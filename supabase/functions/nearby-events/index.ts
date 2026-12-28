import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

type TicketmasterVenue = {
  name?: unknown;
  timezone?: unknown;
  location?: { latitude?: unknown; longitude?: unknown };
  address?: { line1?: unknown };
  city?: { name?: unknown };
  state?: { stateCode?: unknown };
  country?: { countryCode?: unknown };
};

type TicketmasterEvent = {
  id?: unknown;
  name?: unknown;
  url?: unknown;
  images?: Array<{ url?: unknown; width?: unknown }>;
  dates?: {
    status?: { code?: unknown };
    start?: { dateTime?: unknown; localDate?: unknown; localTime?: unknown };
    end?: { dateTime?: unknown };
  };
  classifications?: Array<{ segment?: { name?: unknown }; genre?: { name?: unknown } }>;
  _embedded?: { venues?: TicketmasterVenue[] };
};

type Database = {
  public: {
    Tables: {
      event_api_rate_limits: {
        Row: { scope_key: string; window_started_at: string; request_count: number };
        Insert: { scope_key: string; window_started_at: string; request_count: number };
        Update: { scope_key?: string; window_started_at?: string; request_count?: number };
        Relationships: [];
      };
    };
    Views: {};
    Functions: {
      check_spotsave_event_rate_limit: {
        Args: { caller_hash: string };
        Returns: boolean;
      };
    };
    Enums: {};
    CompositeTypes: {};
  };
};

let rateLimiterClient:ReturnType<typeof createClient<Database>>|null=null;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control':'no-store' }
  });
}

function getServiceRoleKey(): string {
  const legacyKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(legacyKey)return legacyKey;
  const secretKeysJson=Deno.env.get('SUPABASE_SECRET_KEYS');
  if(!secretKeysJson)return'';
  try {
    const secretKeys:unknown=JSON.parse(secretKeysJson);
    if(secretKeys&&typeof secretKeys==='object'&&!Array.isArray(secretKeys)) {
      const defaultKey=(secretKeys as Record<string,unknown>)['default'];
      return typeof defaultKey==='string'?defaultKey:'';
    }
    return'';
  } catch(error) {
    console.error('Supabase secret-key configuration is invalid.');
    return'';
  }
}

async function checkRequestLimit(caller: string, projectUrl: string, serviceRoleKey: string): Promise<boolean> {
  const encoder=new TextEncoder();
  const hmacKey=await crypto.subtle.importKey(
    'raw',encoder.encode(serviceRoleKey),{name:'HMAC',hash:'SHA-256'},false,['sign']
  );
  const digest=await crypto.subtle.sign('HMAC',hmacKey,encoder.encode(caller));
  const callerHash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(!rateLimiterClient)rateLimiterClient=createClient<Database>(projectUrl,serviceRoleKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await rateLimiterClient.rpc('check_spotsave_event_rate_limit',{caller_hash:callerHash});
  if(error)throw new Error(`Rate-limit service failed: ${error.message}`);
  if(typeof data!=='boolean')throw new Error('Rate-limit service returned an unexpected response.');
  return data;
}

function encodeGeohash(latitude: number, longitude: number, precision = 7): string {
  const alphabet='0123456789bcdefghjkmnpqrstuvwxyz';
  let latRange:[number,number]=[-90,90];
  let lngRange:[number,number]=[-180,180];
  let even=true,bit=0,value=0,hash='';
  while(hash.length<precision) {
    const range=even?lngRange:latRange;
    const coordinate=even?longitude:latitude;
    const midpoint=(range[0]+range[1])/2;
    if(coordinate>=midpoint){value=(value<<1)|1;range[0]=midpoint;}
    else{value<<=1;range[1]=midpoint;}
    even=!even;
    if(++bit===5){hash+=alphabet[value];bit=0;value=0;}
  }
  return hash;
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Use POST to search nearby events.' }, 405);

  const apiKey = Deno.env.get('TICKETMASTER_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'Ticketmaster is not configured on this Supabase project yet.' }, 503);
  const projectUrl=Deno.env.get('SUPABASE_URL');
  const serviceRoleKey=getServiceRoleKey();
  if(!projectUrl||!serviceRoleKey)return jsonResponse({error:'The server-side event rate limiter is not configured.'},503);

  // Validate user access tokens with Auth, including projects using asymmetric signing keys.
  const jwt=request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if(!jwt)return jsonResponse({error:'Sign in required.'},401);
  let caller:string;
  try {
    const authClient=createClient(projectUrl,serviceRoleKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error}=await authClient.auth.getUser(jwt);
    if(error||!data.user||data.user.is_anonymous)return jsonResponse({error:'Sign in required.'},401);
    caller=data.user.id;
  }catch{return jsonResponse({error:'Authentication unavailable.'},503);}
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return jsonResponse({error:'JSON required.'},415);
  if(Number(request.headers.get('content-length'))>2048)return jsonResponse({error:'Request too large.'},413);
  let input: Record<string, unknown>;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ error: 'A JSON location is required.' }, 400);
    }
    input = body as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'A JSON location is required.' }, 400);
  }

  const lat = typeof input['lat']==='number'?input['lat']:Number.NaN;
  const lng = typeof input['lng']==='number'?input['lng']:Number.NaN;
  const requestedRadius = typeof input['radiusKm']==='number'?input['radiusKm']:Number.NaN;
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    return jsonResponse({ error: 'The event search location is invalid.' }, 400);
  }
  if (!Number.isFinite(requestedRadius) || requestedRadius < 1 || requestedRadius > 50) {
    return jsonResponse({ error: 'Search radius must be between 1 and 50 km.' }, 400);
  }
  const radiusKm=Math.round(requestedRadius);


  try {
    if(!await checkRequestLimit(caller,projectUrl,serviceRoleKey)) {
      return jsonResponse({error:'Event search limit reached. Try again later.'},429);
    }
  } catch(error) {
    console.error('Event rate limit could not be checked:',error);
    return jsonResponse({error:'Event search is temporarily unavailable.'},503);
  }

  const now=Date.now();
  const params = new URLSearchParams({
    apikey: apiKey,
    geoPoint: encodeGeohash(lat,lng),
    radius: String(radiusKm),
    unit: 'km',
    sort: 'distance,asc',
    size: '100',
    startDateTime: new Date(now-12*60*60*1000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    endDateTime: new Date(now+30*24*60*60*1000).toISOString().replace(/\.\d{3}Z$/, 'Z')
  });

  try {
    const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`, {
      signal: AbortSignal.timeout(10_000),
      headers: { Accept: 'application/json' }
    });
    if (response.status === 401) return jsonResponse({ error: 'Ticketmaster rejected the server API key.' }, 502);
    if (!response.ok) return jsonResponse({ error: 'Ticketmaster event search is temporarily unavailable.' }, 502);

    const result: unknown = await response.json();
    if (!result || typeof result !== 'object') return jsonResponse({ error: 'Ticketmaster returned an unexpected response.' }, 502);
    const embedded=(result as { _embedded?: { events?: TicketmasterEvent[] } })._embedded;
    const events = (embedded?.events || []).flatMap(event => {
      if (typeof event.id !== 'string' || typeof event.name !== 'string' || typeof event.url !== 'string' || event.dates?.status?.code === 'cancelled') return [];
      let eventUrl: URL;
      try { eventUrl=new URL(event.url); } catch { return []; }
      if(eventUrl.protocol!=='https:')return[];
      const venue = event._embedded?.venues?.[0];
      const venueLat = Number(venue?.location?.latitude);
      const venueLng = Number(venue?.location?.longitude);
      if (!Number.isFinite(venueLat) || !Number.isFinite(venueLng)) return [];
      const startsAt=typeof event.dates?.start?.dateTime==='string'?event.dates.start.dateTime:'';
      const endsAt=typeof event.dates?.end?.dateTime==='string'?event.dates.end.dateTime:'';
      const startTime=Date.parse(startsAt),endTime=Date.parse(endsAt);
      if(Number.isFinite(startTime)&&startTime<now&&(!Number.isFinite(endTime)||endTime<now))return[];
      const image = (event.images || [])
        .filter(candidate => typeof candidate.url === 'string' && candidate.url.startsWith('https://'))
        .sort((a, b) => Number(b.width || 0) - Number(a.width || 0))[0]?.url;
      const classification = event.classifications?.[0];
      return [{
        id: event.id,
        name: event.name,
        url: eventUrl.href,
        image: typeof image==='string'?image:'',
        startsAt,
        endsAt,
        localDate: typeof event.dates?.start?.localDate==='string'?event.dates.start.localDate:'',
        localTime: typeof event.dates?.start?.localTime==='string'?event.dates.start.localTime:'',
        timezone: typeof venue?.timezone==='string'?venue.timezone:'',
        status: typeof event.dates?.status?.code==='string'?event.dates.status.code:'',
        venue: typeof venue?.name==='string'?venue.name:'',
        address: [venue?.address?.line1, venue?.city?.name, venue?.state?.stateCode, venue?.country?.countryCode].filter((part):part is string=>typeof part==='string').join(', '),
        lat: venueLat,
        lng: venueLng,
        category: [classification?.segment?.name, classification?.genre?.name].filter((part):part is string=>typeof part==='string').join(' · ')
      }];
    });

    return jsonResponse({ events, source: 'Ticketmaster', checkedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Ticketmaster request failed.');
    return jsonResponse({ error: 'Could not reach Ticketmaster right now.' }, 502);
  }
});


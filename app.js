(() => {
  'use strict';

  const DB_NAME = 'spotsave-local';
  const DB_VERSION = 2;
  const PLACE_STORE = 'places';
  const OUTING_STORE = 'outings';
  const DEFAULT_PROFILE_ACCENT = '#19385f';
  const PROFILE_ACCENTS = new Set([DEFAULT_PROFILE_ACCENT,'#0062cc','#0f766e','#7355a6','#bc5b4b']);
  const MAX_PROFILE_AVATAR_LENGTH = 200000;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const translations = {
    en:{
      'nav.home':'Home','nav.map':'Map','nav.saved':'Saved','nav.discover':'Discover','nav.friends':'Friends','nav.profile':'Profile','nav.settings':'Settings','settings.openAccount':'Edit my profile','settings.safety':"Privacy and safety",'settings.safetyDetails':'Visibility, location and blocked users','settings.erase':"Delete account",
      'home.eyebrow':'YOUR LITTLE CORNER OF THE WORLD','home.title':'Places are better when they’re remembered.','home.description':'Your saved moments and nearby inspiration, together in one place.','home.save':"Save location",
      'settings.localNote':'Your places stay on this device.','settings.eyebrow':"YOUR APP, YOUR WAY",'settings.title':'App settings','settings.language':'Language','settings.languageHint':'Choose the language used in SpotSave.','settings.style':'App style','settings.styleHint':'Choose a premium accent for SpotSave.','settings.visibility':'Account visibility','settings.visibilityPrivate':'Only accepted friends can find and view your account.','settings.visibilityPublic':'Anyone can find your account; sharing remains with friends.','settings.visibilityPrivateOption':'Private','settings.visibilityPublicOption':'Public','settings.privacy':'Privacy','settings.privacyHint':'Places and photos are stored in this browser.','settings.manage':'Manage',
      'settings.radius':'Nearby search radius','settings.radiusHint':'How far SpotSave looks for places and events.','settings.autoRefresh':'Refresh as I move','settings.autoRefreshHint':'Update nearby places when your live location moves.','settings.followMap':'Keep map centered on me','settings.followMapHint':'Follow your location until you move the map yourself.','settings.clearNearby':'Clear nearby cache','settings.clearNearbyHint':'Fetch fresh map and event results next time.',
      'location.off':'Live location is off','location.on':'Live location is on · updates while SpotSave is open','location.waiting':'Waiting for location permission…','location.turnOn':"Turn on live location",'location.turnOff':'Turn off live location','location.label':'Live location',
      'map.findActivities':'Find things to do','map.recenter':'Center on me','map.reset':'Show nearby places ↗','map.saved':'Saved','map.selected':'Selected','map.nearby':'Nearby things to do','map.nearbyHint':'Finding nearby places…','map.explore':"Explore the map",'map.placeSelected':'Place selected','map.saveTitle':"Save where you are",'map.saveHint':'We’ll find your location when you tap save.',
      'discover.eyebrow':'REAL PLACES AROUND YOU','discover.title':'Something good is nearby.','discover.description':'Nearby places come from OpenStreetMap. Upcoming Ticketmaster events appear below when configured.','discover.within':'Within','discover.everything':'Everything','discover.sports':'Sports & play','discover.food':'Food & drink','discover.nature':'Nature & water','discover.culture':'Culture','discover.nightlife':'Going out','discover.shopping':'Shops','events.title':'Upcoming events nearby','events.description':'Ticketmaster listings, dates and ticket links.','events.show':'Show events','events.hide':'Hide events',
      'friends.title':'Your people, one good plan away.','friends.limitation':'Find real SpotSave friends, share places and plan together.','friends.eyebrow':'YOUR INVITES','friends.people':'People to explore with','friends.local':'Saved on this device','friends.add':'Add person','friends.empty':'Search for a username to add your first friend.','friends.invite':'Invite','friends.sharePlace':'Share latest place','friends.message':'Message','friends.remove':'Remove',
      'profile.places':'Saved places','profile.viewPlaces':'View all saved places','profile.outings':'Outings','profile.private':'Private','profile.onDevice':'Stored on this device','profile.eyebrow':'YOUR SPOTSAVE ACCOUNT','profile.edit':'Edit profile','profile.account':'ACCOUNT','profile.saveAccount':'Save account profile','profile.collectionEyebrow':'YOUR PLACES','profile.outingsEyebrow':'PLANS','profile.newOuting':'New outing','profile.emptyPlaces':'Your saved places will appear here.','profile.emptyOutings':'Your outing plans will appear here.','profile.deleteData':'Delete local places',
      'auth.eyebrow':'YOUR PLACES, YOUR PEOPLE','auth.title':"A good place to start.",'auth.intro':'Sign in to pick up where you left off, or make an account to start saving places.','auth.loginTab':'Sign in','auth.signupTab':'Create account','auth.loginTitle':'Welcome back','auth.loginIntro':'Sign in to your SpotSave account.','auth.signupTitle':'Make yourself at home','auth.signupIntro':'Create an account to save places and explore with friends.','auth.google':'Continue with Google','auth.orEmail':'or continue with email','auth.email':'Email address','auth.password':'Password','auth.forgot':'Forgot password?','auth.passwordHint':'Use at least 8 characters.','auth.loginSubmit':'Login','auth.signupSubmit':'Create account','auth.newHere':'New to SpotSave?','auth.haveAccount':'Already have an account?','auth.createAccount':'Create an account','auth.signIn':'Sign in','auth.cardTitle':'A spot worth saving','auth.cardHint':'Your next memory starts nearby.','auth.pointPlaces':'Your places, always close','auth.pointFriends':'Find new places with friends','auth.resetTitle':'Reset your password','auth.resetIntro':'We’ll send a secure password reset link to your email.','auth.backToLogin':'Back to sign in','auth.sendReset':'Send reset link','auth.recoveryEyebrow':'SECURE ACCOUNT RECOVERY','auth.recoveryTitle':'Choose a new password.','auth.recoveryIntro':'Use a password you haven’t used on SpotSave before.','auth.newPassword':'New password','auth.updatePassword':'Update password','auth.resetSent':'If an account exists for that email, a password reset link is on its way.','auth.signupSent':'Check your email to confirm your new account.','auth.signinError':'Could not sign in:','auth.signupError':'Could not create your account:','auth.googleError':'Could not continue with Google:','auth.resetError':'Could not send a reset link:','auth.passwordError':'Could not update your password:','auth.finishEyebrow':'MAKE IT YOURS','auth.finishTitle':'Set up your profile.','auth.finishIntro':'Choose the name friends will see and a unique username.','auth.displayName':'Display name','auth.username':'Username','auth.usernameHint':'3–24 lowercase letters, numbers or underscores.','auth.finish':'Finish account setup','auth.signOut':'Sign out','auth.setupEyebrow':'ONE QUICK SETUP STEP','auth.setupTitle':'Connect your account service.','auth.setupIntro':'SpotSave requires an account to continue. Add your Supabase project URL and public anon key to supabase-config.js, then apply the provided schema.','auth.setupLink':'Open setup guide','auth.loadingEyebrow':'SECURELY CONNECTING','auth.loadingTitle':'Getting your account ready…','auth.loadingIntro':'This may take a moment.',
      'camera.placeName':"Place name",'camera.category':'Category','camera.note':"Add a note",
      'category.food':'Food & drink','category.nature':'Nature','category.culture':'Culture','category.stay':'Stay','category.shopping':'Shopping','category.other':'Other'
    },
    nl:{
      'nav.home':'Home','nav.map':'Kaart','nav.saved':'Bewaard','nav.discover':'Ontdekken','nav.friends':'Vrienden','nav.profile':'Profiel','nav.settings':'Instellingen','settings.openAccount':'Mijn profiel bewerken','settings.safety':"Privacy en veiligheid",'settings.safetyDetails':'Zichtbaarheid, locatie en blokkades','settings.erase':"Account verwijderen",
      'home.eyebrow':'JOUW EIGEN PLEKJE OP DE WERELD','home.title':'Mooie plekken zijn er om te bewaren.','home.description':'Je herinneringen en leuke plekken in de buurt, samen op één plek.','home.save':"Locatie opslaan",
      'settings.localNote':'Je plekken blijven op dit apparaat.','settings.eyebrow':'JOUW APP, JOUW KEUZE','settings.title':'App-instellingen','settings.language':'Taal','settings.languageHint':'Kies de taal van SpotSave.','settings.style':'Appstijl','settings.styleHint':'Kies een luxe accentkleur voor SpotSave.','settings.visibility':'Zichtbaarheid account','settings.visibilityPrivate':'Alleen geaccepteerde vrienden kunnen je account vinden en bekijken.','settings.visibilityPublic':'Iedereen kan je account vinden; delen blijft voor vrienden.','settings.visibilityPrivateOption':'Privé','settings.visibilityPublicOption':'Openbaar','settings.privacy':'Privacy','settings.privacyHint':'Plekken en foto’s worden in deze browser bewaard.','settings.manage':'Beheren',
      'settings.radius':'Zoekafstand in de buurt','settings.radiusHint':'Hoe ver SpotSave zoekt naar plekken en evenementen.','settings.autoRefresh':'Verversen als ik beweeg','settings.autoRefreshHint':'Werk plekken in de buurt bij als je live locatie verandert.','settings.followMap':'Kaart bij mijn locatie houden','settings.followMapHint':'Volg je locatie totdat je de kaart zelf verplaatst.','settings.clearNearby':'Buurtcache wissen','settings.clearNearbyHint':'Haal de volgende keer nieuwe kaart- en evenementresultaten op.',
      'location.off':'Live locatie staat uit','location.on':'Live locatie staat aan · bijgewerkt zolang SpotSave open is','location.waiting':'Wachten op locatietoestemming…','location.turnOn':"Live locatie aanzetten",'location.turnOff':'Live locatie uitzetten','location.label':'Live locatie',
      'map.findActivities':'Zoek leuke dingen','map.recenter':'Mijn locatie','map.reset':'Toon plekken in de buurt ↗','map.saved':'Bewaard','map.selected':'Geselecteerd','map.nearby':'Leuke dingen in de buurt','map.nearbyHint':'Leuke plekken in de buurt zoeken…','map.explore':"Ontdek de kaart",'map.placeSelected':'Plek geselecteerd','map.saveTitle':"Locatie opslaan",'map.saveHint':'We zoeken je locatie als je op opslaan tikt.',
      'discover.eyebrow':'ECHTE PLEKKEN OM JE HEEN','discover.title':'Er is iets leuks in de buurt.','discover.description':'Plekken komen van OpenStreetMap. Hieronder staan Ticketmaster-evenementen als die zijn ingesteld.','discover.within':'Binnen','discover.everything':'Alles','discover.sports':'Sport & spel','discover.food':'Eten & drinken','discover.nature':'Natuur & water','discover.culture':"Cultuur",'discover.nightlife':'Uitgaan','discover.shopping':'Winkels','events.title':'Evenementen in de buurt','events.description':'Ticketmaster-evenementen, data en ticketlinks.','events.show':'Toon evenementen','events.hide':'Verberg evenementen',
      'friends.title':'Samen eropuit, met jouw mensen.','friends.limitation':'Bewaar vrienden lokaal en deel uitnodigingen vanaf dit apparaat. Online berichten en posts zijn nog niet beschikbaar.','friends.eyebrow':'JOUW UITNODIGINGEN','friends.people':'Mensen om mee op pad te gaan','friends.local':'Bewaard op dit apparaat','friends.add':'Persoon toevoegen','friends.empty':'Voeg iemand toe en deel daarna een uitnodiging of plek.','friends.invite':'Uitnodigen','friends.sharePlace':'Nieuwste plek delen','friends.message':'Berichtlink','friends.remove':'Verwijderen',
      'profile.places':"Bewaarde plekken",'profile.viewPlaces':'Bekijk alle bewaarde plekken','profile.outings':'Uitjes','profile.private':'Privé','profile.onDevice':'Op dit apparaat opgeslagen','profile.eyebrow':'JOUW SPOTSAVE-ACCOUNT','profile.edit':'Profiel bewerken','profile.account':'ACCOUNT','profile.saveAccount':'Accountprofiel opslaan','profile.collectionEyebrow':'JOUW PLEKKEN','profile.outingsEyebrow':'PLANNEN','profile.newOuting':"Nieuw uitje",'profile.emptyPlaces':'Je bewaarde plekken verschijnen hier.','profile.emptyOutings':'Je uitjes verschijnen hier.','profile.deleteData':'Lokale plekken wissen',
      'auth.eyebrow':'JOUW PLEKKEN, JOUW MENSEN','auth.title':'Een mooie plek om te beginnen.','auth.intro':'Log in om verder te gaan waar je was, of maak een account om plekken te bewaren.','auth.loginTab':'Inloggen','auth.signupTab':'Account maken','auth.loginTitle':'Welkom terug','auth.loginIntro':'Log in op je SpotSave-account.','auth.signupTitle':'Voel je thuis','auth.signupIntro':'Maak een account om plekken te bewaren en met vrienden te ontdekken.','auth.google':'Doorgaan met Google','auth.orEmail':'of ga verder met e-mail','auth.email':'E-mailadres','auth.password':'Wachtwoord','auth.forgot':'Wachtwoord vergeten?','auth.passwordHint':'Gebruik minimaal 8 tekens.','auth.loginSubmit':'Inloggen','auth.signupSubmit':'Account maken','auth.newHere':'Nieuw bij SpotSave?','auth.haveAccount':'Heb je al een account?','auth.createAccount':'Account maken','auth.signIn':'Inloggen','auth.cardTitle':'Een plek om te bewaren','auth.cardHint':'Je volgende herinnering begint dichtbij.','auth.pointPlaces':'Je plekken altijd bij de hand','auth.pointFriends':'Ontdek nieuwe plekken met vrienden','auth.resetTitle':'Wachtwoord opnieuw instellen','auth.resetIntro':'We sturen een beveiligde link om je wachtwoord opnieuw in te stellen.','auth.backToLogin':'Terug naar inloggen','auth.sendReset':'Herstellink versturen','auth.recoveryEyebrow':'BEVEILIGD ACCOUNTHERSTEL','auth.recoveryTitle':'Kies een nieuw wachtwoord.','auth.recoveryIntro':'Kies een wachtwoord dat je nog niet voor SpotSave gebruikt.','auth.newPassword':'Nieuw wachtwoord','auth.updatePassword':'Wachtwoord wijzigen','auth.resetSent':'Als er een account met dit e-mailadres bestaat, komt de herstellink eraan.','auth.signupSent':'Controleer je e-mail om je nieuwe account te bevestigen.','auth.signinError':'Inloggen is niet gelukt:','auth.signupError':'Account aanmaken is niet gelukt:','auth.googleError':'Inloggen met Google is niet gelukt:','auth.resetError':'De herstellink kon niet verstuurd worden:','auth.passwordError':'Wachtwoord wijzigen is niet gelukt:','auth.finishEyebrow':'MAAK HET VAN JOU','auth.finishTitle':'Stel je profiel in.','auth.finishIntro':'Kies de naam die vrienden zien en een unieke gebruikersnaam.','auth.displayName':'Weergavenaam','auth.username':'Gebruikersnaam','auth.usernameHint':'3–24 kleine letters, cijfers of underscores.','auth.finish':'Account instellen','auth.signOut':'Afmelden','auth.setupEyebrow':'EEN KORTE INSTELSTAP','auth.setupTitle':'Koppel je accountservice.','auth.setupIntro':'SpotSave vereist een account. Vul de Supabase-project-URL en openbare anon key in supabase-config.js in en voer daarna het meegeleverde schema uit.','auth.setupLink':'Open de installatiegids','auth.loadingEyebrow':'VEILIG VERBINDEN','auth.loadingTitle':'Je account wordt klaargemaakt…','auth.loadingIntro':'Dit kan even duren.',
      'camera.placeName':"Naam van de plek",'camera.category':"Categorie",'camera.note':"Notitie toevoegen",
      'category.food':'Eten & drinken','category.nature':"Natuur",'category.culture':"Cultuur",'category.stay':"Overnachten",'category.shopping':"Winkelen",'category.other':"Overig"
    }
  };
  Object.assign(translations.en,{
    'friends.limitation':'Sign in to find real SpotSave members, add friends and make shared trip maps. Accepted friends can add places, photos and ideas together.',
    'friends.connect':'Sign in or create an account','friends.sharedEyebrow':'PLAN IT TOGETHER','friends.sharedTitle':'Shared trip maps',
    'friends.sharedDescription':'Make a map for a holiday or day out. Everyone you invite can add places, photos and ideas.',
    'friends.sharedConnect':'Connect a SpotSave account to create shared maps and invite real friends.',
    'friends.mapName':'Trip or day-out name','friends.mapNamePlaceholder':'For example: Summer holiday','friends.createMap':'Create a shared map',
    'friends.refresh':'Refresh','friends.noMaps':'No shared maps yet. Create one, then invite accepted friends.',
    'friends.sharedMap':'SHARED MAP','friends.openMap':'Open map','friends.close':'Close','friends.members':'People on this map',
    'friends.addMember':'Add friend','friends.addSavedPlace':'Add one of your saved places','friends.ideaPlaceholder':'Add a note or idea for everyone',
    'friends.addPlace':'Add to trip map','friends.locations':'Places and photos','friends.noPlaces':'No places yet. Add one from your saved places or pin a spot on the map.',
    'friends.ideas':'Ideas for the trip','friends.ideaBoardPlaceholder':'What should we do together?','friends.addIdea':'Share idea',
    'friends.mapAddSelected':'Add selected place to trip','friends.noFriendsToInvite':'Add and accept a friend first',
    'friends.savedPlaceOption':'Choose a saved place','friends.you':'You','friends.removeMember':'Remove member',
    'friends.mapMember':'On this map','friends.mapAddedBy':'Added by','friends.removePlace':'Remove place','friends.showOnMap':"Show on map",
    'friends.removeIdea':'Remove idea','friends.mapReady':'This shared map is ready to plan together.',
    'friends.manageMap':'Manage map','friends.addPhoto':'Add an optional photo',
    'friends.localContact':'Local contact · not connected in SpotSave',
    'friends.chooseFriend':'Choose a friend to invite',
    'friends.mapNeedsAccount':'Sign in to see and create shared maps.','friends.mapNoFriends':'Add a SpotSave friend before inviting people to a map.',
    'friends.mapNoSaved':'Save a place on this device first, or pin a new spot on the shared map.',
    'friends.mapAdded':'Place added to the shared map.','friends.ideaAdded':'Idea shared with the group.',
    'friends.mapCreated':'Shared map created. Invite friends to join.','friends.memberAdded':'Friend added to the shared map.',
    'friends.memberRemoved':'Member removed from the shared map.','friends.mapPlaceRemoved':'Place removed from the shared map.',
    'friends.mapIdeaRemoved':'Idea removed.','friends.refreshing':'Refreshing shared maps…','friends.noMapMember':'No accepted friends to add yet.',
    'auth.backToApp':'Back to SpotSave',
  });
  Object.assign(translations.nl,{
    'friends.limitation':'Log in om echte SpotSave-leden te vinden, vrienden toe te voegen en gedeelde kaarten te maken. Geaccepteerde vrienden kunnen samen plekken, foto’s en ideeën toevoegen.',
    'friends.connect':'Inloggen of account maken','friends.sharedEyebrow':'PLAN HET SAMEN','friends.sharedTitle':'Gedeelde uitjeskaarten',
    'friends.sharedDescription':'Maak een kaart voor een vakantie of dagje uit. Iedereen die je uitnodigt kan plekken, foto’s en ideeën toevoegen.',
    'friends.sharedConnect':'Koppel een SpotSave-account om gedeelde kaarten te maken en echte vrienden uit te nodigen.',
    'friends.mapName':'Naam van vakantie of dagje uit','friends.mapNamePlaceholder':'Bijvoorbeeld: Zomervakantie','friends.createMap':'Gedeelde kaart maken',
    'friends.refresh':'Verversen','friends.noMaps':'Nog geen gedeelde kaarten. Maak er een en nodig geaccepteerde vrienden uit.',
    'friends.sharedMap':'GEDEELDE KAART','friends.openMap':'Kaart openen','friends.close':'Sluiten','friends.members':'Mensen op deze kaart',
    'friends.addMember':'Vriend toevoegen','friends.addSavedPlace':'Een van je bewaarde plekken toevoegen','friends.ideaPlaceholder':'Voeg een notitie of idee toe voor iedereen',
    'friends.addPlace':'Aan de uitjeskaart toevoegen','friends.locations':'Plekken en foto’s','friends.noPlaces':'Nog geen plekken. Voeg een bewaarde plek toe of prik een plek op de kaart.',
    'friends.ideas':'Ideeën voor het uitje','friends.ideaBoardPlaceholder':'Wat zullen we samen doen?','friends.addIdea':'Idee delen',
    'friends.mapAddSelected':'Geselecteerde plek aan uitje toevoegen','friends.noFriendsToInvite':'Voeg eerst een vriend toe en accepteer die',
    'friends.savedPlaceOption':'Kies een bewaarde plek','friends.you':'Jij','friends.removeMember':'Lid verwijderen',
    'friends.mapMember':'Op deze kaart','friends.mapAddedBy':'Toegevoegd door','friends.removePlace':"Plek verwijderen",'friends.showOnMap':'Toon op de kaart',
    'friends.removeIdea':'Idee verwijderen','friends.mapReady':'Deze gedeelde kaart is klaar om samen te plannen.',
    'friends.manageMap':'Kaart beheren','friends.addPhoto':'Voeg eventueel een foto toe',
    'friends.localContact':'Lokaal contact · nog geen SpotSave-vriend',
    'friends.chooseFriend':'Kies een vriend om uit te nodigen',
    'friends.mapNeedsAccount':'Log in om gedeelde kaarten te zien en te maken.','friends.mapNoFriends':'Voeg eerst een SpotSave-vriend toe voordat je iemand uitnodigt.',
    'friends.mapNoSaved':'Bewaar eerst een plek op dit apparaat of prik een nieuwe plek op de gedeelde kaart.',
    'friends.mapAdded':'Plek toegevoegd aan de gedeelde kaart.','friends.ideaAdded':'Idee gedeeld met de groep.',
    'friends.mapCreated':'Gedeelde kaart gemaakt. Nodig vrienden uit om mee te doen.','friends.memberAdded':'Vriend toegevoegd aan de gedeelde kaart.',
    'friends.memberRemoved':'Lid verwijderd van de gedeelde kaart.','friends.mapPlaceRemoved':'Plek verwijderd van de gedeelde kaart.',
    'friends.mapIdeaRemoved':'Idee verwijderd.','friends.refreshing':'Gedeelde kaarten verversen…','friends.noMapMember':'Je hebt nog geen geaccepteerde vrienden om toe te voegen.',
    'auth.backToApp':'Terug naar SpotSave',
  });
  Object.assign(translations.en,{
    'discover.spinEyebrow':'YOUR NEXT LITTLE ADVENTURE','discover.spinTitle':'Let the neighborhood choose.','discover.spinDescription':'Spin real nearby places into a spontaneous plan. Keep your location on or search a town.','discover.spinPlaceholder':'Try a town, like Drunen','discover.spinSearch':'Search this place','discover.spinButton':'Spin for a spot','discover.spinAgain':'Spin again','discover.spinLocationNearby':'Using your current location','discover.spinLocationSelected':'Exploring around','discover.spinLocationWithin':'Exploring only within','discover.spinLocationUnknown':'Pick a place above or turn on location to get started.','discover.spinFinding':'Finding real places around','discover.spinEmpty':'No nearby places to spin yet. Try another place or refresh Discover.','discover.spinFilterEmpty':'No places in this category nearby. Try another category.','discover.spinCandidateCount':'real nearby places to discover','discover.spinCandidateCountArea':'real places inside','discover.loadMore':'Show more places','discover.spinWinner':'Your surprise stop','discover.spinDirections':'Get directions','discover.spinMap':"Show on map",'discover.spinSave':'Save this spot','discover.spinAddressError':'We couldn’t find that place. Try a nearby town or a full address.','discover.spinPhotoCredit':'Photo source'
  });
  Object.assign(translations.en,{
    'discover.viewForYou':'For you','discover.viewNearby':'Nearby','discover.viewNow':'Now','discover.viewFriends':'From friends',
    'discover.searchPlaceholder':'Search nearby restaurants, sports and places','discover.interests':'Your interests','discover.interestFood':'Food','discover.interestSports':'Sports','discover.interestNature':'Nature','discover.interestCulture':'Culture','discover.interestNightlife':'Going out','discover.interestShopping':'Shopping',
    'discover.personalizedNote':'Recommendations are ranked on this device using your interests, saved places and distance.','discover.friendEmpty':'No shared friend recommendations yet. Add friends and explore their shared places.','discover.friendSignIn':'Sign in to discover places your friends have shared.','discover.fromFriend':'Shared by','discover.nowEmpty':'No events happening now or starting soon were found. Check the event links or explore nearby places.','discover.nowSoon':'Starting soon','discover.nowLive':'Happening now','discover.nowToday':'Today',
    'discover.planEyebrow':'OUTING IDEAS','discover.planTitle':'Ideas for your available time','discover.planDescription':'Get a shortlist of real nearby places and events. This is not a timed itinerary: travel and visit times are not estimated. Check routes, opening hours and event details before you go.','discover.planTime':'Available time','discover.planHour1':'1 hour','discover.planHour2':'2 hours','discover.planHour4':'4 hours','discover.planHour6':'6 hours','discover.planBuild':'Suggest ideas','discover.planSave':'Save to outings','discover.planShare':'Add to shared map','discover.planFriends':'Plan with friends','discover.planEmpty':'Load nearby places first, then get outing ideas.','discover.planReady':'Here’s a shortlist of nearby places and events. It is not a timed itinerary; travel, visit durations and opening hours are not estimated.','discover.planSaved':'Your outing is saved in Outings.','discover.planShared':'Plan added to the shared map.','discover.planNoSharedMap':'Open or create a shared map first to share this plan.',
    'events.setupNeeded':'Live event cards need the optional Ticketmaster key and nearby-events Supabase function. Until configured, use these live event-search links.','events.happeningNow':'Happening now','events.today':'Today','events.startingSoon':'Starting soon'
  });
  Object.assign(translations.nl,{
    'discover.spinEyebrow':'JOUW VOLGENDE AVONTUURTJE','discover.spinTitle':'Laat de buurt kiezen.','discover.spinDescription':'Draai echte plekken in de buurt bij elkaar en maak er spontaan een uitje van. Gebruik je locatie of zoek een plaats.','discover.spinPlaceholder':'Bijvoorbeeld Drunen','discover.spinSearch':'Zoek deze plaats','discover.spinButton':'Draai voor een plek','discover.spinAgain':'Draai nog eens','discover.spinLocationNearby':'Je huidige locatie wordt gebruikt','discover.spinLocationSelected':'Ontdekken rond','discover.spinLocationWithin':'Plekken alleen binnen','discover.spinLocationUnknown':'Kies hierboven een plaats of zet locatie aan.','discover.spinFinding':'Echte plekken zoeken rond','discover.spinEmpty':'Nog geen plekken om uit te kiezen. Probeer een andere plaats of vernieuw Ontdekken.','discover.spinFilterEmpty':'Geen plekken in deze categorie. Probeer een andere categorie.','discover.spinCandidateCount':'echte plekken in de buurt','discover.spinCandidateCountArea':'echte plekken binnen','discover.loadMore':'Toon meer plekken','discover.spinWinner':'Jouw verrassingsplek','discover.spinDirections':'Route bekijken','discover.spinMap':'Toon op de kaart','discover.spinSave':"Bewaar deze plek",'discover.spinAddressError':'Die plaats konden we niet vinden. Probeer een dorp of een volledig adres.','discover.spinPhotoCredit':'Fotobron'
  });
  Object.assign(translations.nl,{
    'discover.viewForYou':'Voor jou','discover.viewNearby':'Dichtbij','discover.viewNow':'Nu','discover.viewFriends':'Van vrienden',
    'discover.searchPlaceholder':'Zoek restaurants, sport en plekken in de buurt','discover.interests':'Jouw interesses','discover.interestFood':'Eten','discover.interestSports':'Sport','discover.interestNature':"Natuur",'discover.interestCulture':"Cultuur",'discover.interestNightlife':'Uitgaan','discover.interestShopping':"Winkelen",
    'discover.personalizedNote':'Aanbevelingen worden op dit apparaat gerangschikt op basis van je interesses, bewaarde plekken en afstand.','discover.friendEmpty':'Nog geen gedeelde aanbevelingen van vrienden. Voeg vrienden toe en bekijk hun plekken.','discover.friendSignIn':'Log in om plekken te ontdekken die je vrienden hebben gedeeld.','discover.fromFriend':'Gedeeld door','discover.nowEmpty':'Geen evenementen gevonden die nu bezig zijn of binnenkort beginnen. Bekijk de agenda-links of ontdek plekken in de buurt.','discover.nowSoon':'Begint binnenkort','discover.nowLive':'Nu bezig','discover.nowToday':'Vandaag',
    'discover.planEyebrow':'IDEEËN VOOR EEN UITJE','discover.planTitle':'Ideeën voor de tijd die je hebt','discover.planDescription':'Krijg een lijst met echte plekken en evenementen in de buurt. Dit is geen tijdschema: reistijden en bezoekduur worden niet berekend. Controleer routes, openingstijden en evenementgegevens voordat je vertrekt.','discover.planTime':'Beschikbare tijd','discover.planHour1':'1 uur','discover.planHour2':'2 uur','discover.planHour4':'4 uur','discover.planHour6':'6 uur','discover.planBuild':'Geef ideeën','discover.planSave':'Bewaar bij uitjes','discover.planShare':'Deel op gedeelde kaart','discover.planFriends':'Plan met vrienden','discover.planEmpty':'Laad eerst plekken in de buurt en bekijk daarna uitjesideeën.','discover.planReady':'Hier is een lijst met plekken en evenementen in de buurt. Dit is geen tijdschema; reis- en bezoekduur en openingstijden zijn niet berekend.','discover.planSaved':'Je uitje staat nu bij Uitjes.','discover.planShared':'Ideeën toegevoegd aan de gedeelde kaart.','discover.planNoSharedMap':'Open of maak eerst een gedeelde kaart om dit plan te delen.',
    'events.setupNeeded':'Live evenementkaarten vereisen de optionele Ticketmaster-sleutel en de Supabase-functie nearby-events. Gebruik tot die tijd de actuele agenda-links.','events.happeningNow':'Nu bezig','events.today':'Vandaag','events.startingSoon':'Begint binnenkort'
  });
  function readLanguage() {
    try {
      const saved=localStorage.getItem('spotsave-language');
      return saved==='nl'||saved==='en'?saved:(navigator.language||'').toLowerCase().startsWith('nl')?'nl':'en';
    } catch (error) {
      console.warn('Language preference could not be read:',error);
      return 'en';
    }
  }
  function readFriends() {
    try {
      const saved=JSON.parse(localStorage.getItem(scopedKey('spotsave-friends'))||'[]');
      return Array.isArray(saved)?saved.filter(friend=>friend&&typeof friend.id==='string'&&typeof friend.name==='string'):[];
    } catch (error) {
      console.warn('Local friend list could not be read:',error);
      return [];
    }
  }
  function readProfile() {
    try {
      const saved=JSON.parse(localStorage.getItem(scopedKey('spotsave-profile'))||'{}');
      const avatar=typeof saved.avatar==='string'&&saved.avatar.startsWith('data:image/jpeg;base64,')&&saved.avatar.length<=MAX_PROFILE_AVATAR_LENGTH?saved.avatar:'';
      const accent=PROFILE_ACCENTS.has(saved.accent)?saved.accent:DEFAULT_PROFILE_ACCENT;
      const appStyle=['navy','blue','sage','violet','sunset','jubon'].includes(saved.appStyle)?saved.appStyle:'navy';
      return {name:typeof saved.name==='string'?saved.name:'Your little atlas',bio:typeof saved.bio==='string'?saved.bio:'A personal collection of places to keep.',avatar,accent,appStyle};
    } catch (error) {
      console.warn('Saved profile settings could not be read:',error);
      return {name:'Your little atlas',bio:'A personal collection of places to keep.',avatar:'',accent:DEFAULT_PROFILE_ACCENT,appStyle:'navy'};
    }
  }
  function readPreference(key,fallback) {
    try {
      const saved=localStorage.getItem(key);
      return saved===null?fallback:saved;
    } catch(error) {
      console.warn(`Preference "${key}" could not be read:`,error);
      return fallback;
    }
  }
  function readDiscoveryRadius() {
    const radius=Number(readPreference('spotsave-discovery-radius','5000'));
    return [5000,10000,25000,50000].includes(radius)?radius:5000;
  }
  function savePreference(key,value) {
    try{localStorage.setItem(key,String(value));}
    catch(error){console.warn(`Preference "${key}" could not be saved:`,error);toast(`Could not save this setting: ${error.message}`,true);}
  }
  function readDiscoverInterests() {
    const saved=readPreference('spotsave-discover-interests','');
    return new Set(saved.split(',').filter(kind=>['sports','food','nature','culture','nightlife','shopping'].includes(kind)));
  }
  const supabaseConfig=window.SPOTSAVE_CONFIG||{};
  const supabaseProjectUrl=typeof supabaseConfig.supabaseUrl==='string'?supabaseConfig.supabaseUrl.trim():'';
  const supabasePublicKey=/^sb_publishable_[a-zA-Z0-9_-]+$/.test(supabaseConfig.supabaseAnonKey)?supabaseConfig.supabaseAnonKey.trim():'';
  const validSupabaseProjectUrl=/^https:\/\/[^/?#]+\/?$/.test(supabaseProjectUrl)
    ||/^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/?$/.test(supabaseProjectUrl);
  // Keys are per browser and verified account. The device key is non-exportable.
  let verifiedId='',deviceKey=null;
  const scopedKey=name=>name+':'+(verifiedId||'signed-out');
  async function loadDeviceKey(){
    const candidate=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    return new Promise((resolve,reject)=>{
      const tx=state.db.transaction('device','readwrite');
      const store=tx.objectStore('device'),req=store.get('key');
      req.onsuccess=()=>{if(!req.result)store.add(candidate,'key');};
      tx.oncomplete=()=>resolve(req.result||candidate);
      tx.onabort=()=>reject(tx.error);
    });
  }
  function recordParams(store,id,iv){
    return {name:'AES-GCM',iv,additionalData:new TextEncoder().encode(JSON.stringify([verifiedId,store,id]))};
  }
  async function sealRecord(store,record){
    const {photo,...fields}=record;
    const metadata=new TextEncoder().encode(JSON.stringify([fields,photo?.type||'']));
    const header=new DataView(new ArrayBuffer(4));
    header.setUint32(0,metadata.length);
    const bytes=await new Blob([header,metadata,photo||'']).arrayBuffer();
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ciphertext=await crypto.subtle.encrypt(recordParams(store,record.id,iv),deviceKey,bytes);
    return {id:record.id,iv,ciphertext};
  }
  async function openRecord(store,row){
    const bytes=await crypto.subtle.decrypt(recordParams(store,row.id,row.iv),deviceKey,row.ciphertext);
    const length=new DataView(bytes).getUint32(0);
    const [record,type]=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,length)));
    if(type)record.photo=new Blob([bytes.slice(4+length)],{type});
    return record;
  }
  async function writeRecord(store,method,record){
    const row=await sealRecord(store,record);
    return request(store,'readwrite',target=>target[method](row));
  }
  async function readRecords(store){
    const rows=await request(store,'readonly',target=>target.getAll());
    const result=[];
    for(let i=0;i<rows.length;i+=6){
      result.push(...await Promise.all(rows.slice(i,i+6).map(row=>openRecord(store,row))));
    }
    return result;
  }

  const state = {
    db:null, places:[], outings:[], map:null, mapInitialized:false, detailMap:null, markers:new Map(),markerIcons:new Map(),markerPhotoUrls:new Map(), userMarker:null,userAccuracyCircle:null,sharedMapMarkers:new Map(),
    currentPosition:null,currentAccuracy:0, selected:null, selectedMarker:null, stream:null,
    facing:'environment', capturedBlob:null, cameraStage:'closed', cameraAutoCapture:false, replacingId:null, cameraRequestId:0,
    saveBusy:false,         discover:[], discoverVisibleCount:48,discoverKind:'all',discoverView:'for-you',discoverSearchTerm:'',discoverInterests:readDiscoverInterests(),smartPlan:[],smartPlanSaved:false,discoverController:null,discoverLoading:false,discoverError:'',discoverSource:'Overpass',nominatimLastRequestAt:0,
    discoverCache:new Map(), discoverMarkers:new Map(), discoverLoadedAt:0, discoverRadius:0, discoverCenter:null, discoverScope:'nearby', discoverSaveId:'', savedView:'grid',overpassEndpointIndex:0,photoController:null,spinLocationController:null,spinOptions:[],spinRotation:0,spinSelectedId:'',spinBusy:false,spinRoundId:0,mapRenderTimer:0,
    events:[], eventMarkers:new Map(), eventCache:new Map(), eventRequestId:0, eventPanelOpen:false,eventStatusMessage:'',eventPromise:null, supabase:null, socialUser:null, socialProfile:null,
    socialFriends:[], socialRequests:[], socialOutgoing:[], socialPosts:[], socialChatFriend:null,socialLoadingUserId:'',
    sharedMaps:[],activeSharedMap:null,sharedMapChannel:null,sharedMapsChannel:null,sharedMapRefreshTimer:0,sharedMapRequestId:0,sharedMapDetailRequestId:0,sharedMapStatusMessage:'',sharedMapStatusError:false,
    socialSearchResult:null, socialStatusMessage:'', authStatusMessage:'', authAccountLoading:false,
    authMode:'login', authResetOpen:false, authRecoveryMode:false,
    searchTimer:0, searchController:null, page:'home',
    locationWatchId:null, locationReady:false, locationRequest:null, followLocation:false,
    autoRefreshDiscover:readPreference('spotsave-auto-refresh-discover','true')!=='false',
    discoveryRadiusPreference:readDiscoveryRadius(),language:readLanguage(), friends:readFriends(),
    profile:readProfile(),accountVisibility:'private',appStyle:readProfile().appStyle
  };
  for(const [key,[en,nl]] of Object.entries(window.SpotSaveLabels)){translations.en['extra.'+key]=en;translations.nl['extra.'+key]=nl;}
  const t=key=>translations[state.language]?.[key]||translations.en[key]||key;
  const escapeHtml = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const timeLabel = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? (state.language==='nl'?'Zojuist':'Just now') : new Intl.DateTimeFormat(state.language==='nl'?'nl-NL':'en-US',{month:'short',day:'numeric',year:'numeric'}).format(date);
  };
  const distance = (a,b) => {
    const rad = n => n * Math.PI / 180;
    const dLat=rad(b.lat-a.lat),dLon=rad(b.lng-a.lng);
    const x=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
    return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
  };
  const directionsUrl=(lat,lng)=>`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${Number(lat)},${Number(lng)}`)}&travelmode=walking`;
  function toast(message,error=false) {
    const el=document.createElement('div');
    el.className=`toast${error?' error':''}`;
    el.textContent=message;
    $('#toast-region').append(el);
    window.setTimeout(()=>el.remove(),3800);
  }
  Object.assign(translations.en,{"welcome.0":"YOUR RECENT MEMORIES","welcome.1":"From your little atlas","welcome.2":"All saved places →","welcome.3":"A FRESH IDEA","welcome.4":"Make today a little more interesting.","welcome.5":"Find real parks, sports spots, cafés and places around you.","welcome.6":"Explore nearby ↗","welcome.7":"YOUR PLANS","welcome.8":"Make an outing of it.","welcome.9":"Collect your favorite stops into one simple plan.","welcome.10":"See your outings →","welcome.11":"Your first memory goes here.","welcome.12":"Pick a spot on the map and save it with a photo, or find something nearby.","welcome.13":"Open map →","welcome.14":"Find near me"});
  Object.assign(translations.nl,{"welcome.0":"JE LAATSTE HERINNERINGEN","welcome.1":"Onlangs bewaard","welcome.2":"Alles bekijken →","welcome.3":"IN DE BUURT","welcome.4":"Zin om eropuit te gaan?","welcome.5":"Ontdek parken, cafés en sportplekken bij jou in de buurt.","welcome.6":"Ontdek de buurt ↗","welcome.7":"JE PLANNEN","welcome.8":"Plan een uitje","welcome.9":"Combineer je favoriete plekken in één uitje.","welcome.10":"Bekijk je uitjes →","welcome.11":"Waar begint je verzameling?","welcome.12":"Kies een plek op de kaart en bewaar die met een foto.","welcome.13":"Open de kaart →","welcome.14":"Zoek in de buurt"});
  Object.assign(translations.nl,{'profile.viewOutings':'Bekijk alle uitjes','profile.back':'Terug naar instellingen','mode.label':'Weergave','mode.hint':'Licht of donker, los van je accentkleur.','mode.dark':'Donker','mode.light':'Licht'});
  Object.assign(translations.en,{'profile.viewOutings':'View all outings','profile.back':'Back to settings','mode.label':'Appearance','mode.hint':'Choose light or dark independently of your accent colour.','mode.dark':'Dark','mode.light':'Light'});
  function applyDisplayMode(value){
    const mode=value==='light'?'light':'dark';
    document.body.dataset.mode=mode;
    document.querySelectorAll('[data-display-mode]').forEach(select=>select.value=mode);
    updateThemeColor();
  }
  Object.assign(translations.nl,{"trip.people":"Vrienden","trip.maps":"Gedeelde kaarten","trip.own":"Mijn kaart","trip.switch":"Kaart kiezen","trip.add":"Plek en foto toevoegen","trip.help":"Zoek op gebruikersnaam en stuur een verzoek. Zodra jullie vrienden zijn, kun je elkaar uitnodigen via Gedeelde kaarten.","trip.steps":"Geef je kaart een naam. Kies daarna wie er mee mag doen. Open de kaart en tik op een plek om een foto toe te voegen.","trip.username":"Naam of @gebruikersnaam","trip.tap":"Tik op de kaart om een plek met foto toe te voegen.","trip.visible":"Zichtbaar voor alle leden van","trip.upload":"Bezig met toevoegen…","trip.done":"Plek toegevoegd aan","trip.fail":"Toevoegen mislukt. Controleer de foto en probeer opnieuw.","trip.invite":"Uitnodigingslink delen ↗","trip.group":"Samen op pad","trip.title":"Vrienden","trip.account":"JOUW NETWERK","trip.feed":"Vrienden en berichten","trip.private":"Standaard privé","trip.find":"Vriend toevoegen","trip.requests":"Verzoeken","trip.list":"Mijn vrienden","trip.posts":"Plekken van vrienden","trip.share":"Deel mijn laatst bewaarde plek","trip.search":"Zoeken","trip.refresh":"Vernieuwen","trip.saved":"Bewaarde plekken","trip.together":"Samen iets ontdekken"});
  Object.assign(translations.en,{"trip.people":"Friends","trip.maps":"Shared maps","trip.own":"My map","trip.switch":"Choose a map","trip.add":"Add place and photo","trip.help":"Search by username and send a request. Once you are friends, invite each other under Shared maps.","trip.steps":"Name your map, then choose who can join. Open the map and tap a spot to add a photo.","trip.username":"Name or @username","trip.tap":"Tap the map to add a place with a photo.","trip.visible":"Visible to all members of","trip.upload":"Adding…","trip.done":"Place added to","trip.fail":"Unable to save. Check the photo and try again.","trip.invite":"Share invite link ↗","trip.group":"Explore together","trip.title":"Friends","trip.account":"YOUR NETWORK","trip.feed":"Friends and messages","trip.private":"Private by default","trip.find":"Find a friend","trip.requests":"Requests","trip.list":"My friends","trip.posts":"Friends’ places","trip.share":"Share my latest saved place","trip.search":"Search","trip.refresh":"Refresh","trip.saved":"Saved places","trip.together":"Find somewhere together"});
  Object.assign(translations.nl,{"trip.none":"Geen nieuwe verzoeken.","trip.empty":"Zoek op gebruikersnaam om een vriend toe te voegen.","trip.emptyFeed":"Nog geen gedeelde plekken. Deel een bewaarde plek met je vrienden.","trip.accept":"Accepteren","trip.decline":"Weigeren","trip.message":"Bericht","trip.remove":"Verwijderen","trip.cancel":"Annuleren","trip.addFriend":"Verzoek sturen","trip.sent":"Verzoek verstuurd","trip.already":"Jullie zijn al vrienden","trip.self":"Dit ben jij.","trip.incoming":"wil vrienden worden","trip.privacy":"Alleen vrienden zien wat je deelt. Je eigen kaart blijft privé.","trip.tapName":"Nieuwe plek"});
  Object.assign(translations.en,{"trip.none":"No new friend requests.","trip.empty":"Search for a username to add your first friend.","trip.emptyFeed":"No shared places yet. Add a friend, then share a saved place.","trip.accept":"Accept","trip.decline":"Decline","trip.message":"Message","trip.remove":"Remove","trip.cancel":"Cancel","trip.addFriend":"Add friend","trip.sent":"Request sent","trip.already":"Already friends","trip.self":"This is your account.","trip.incoming":"sent a request","trip.privacy":"Only friends see what you share. Your personal map stays private.","trip.tapName":"New place"});
  Object.assign(translations.nl,{"simple.maps":"Kaarten","simple.ideas":"Ideeën","simple.board":"Ideeën delen","simple.select":"Kaart","simple.first":"Maak eerst een gedeelde kaart om ideeën te delen.","simple.create":"Kaart maken","simple.empty":"Nog geen ideeën. Wat willen jullie samen doen?","simple.example":"Bijv. picknicken in het park","simple.add":"Idee delen","simple.newmap":"Naam van de nieuwe kaart","simple.who":"Alleen de leden van deze kaart zien je idee.","simple.loading":"Ideeën ophalen…","simple.mine":"Jij","simple.manage":"Beheren","simple.group":"Samen op pad","simple.send":"Stuur","simple.message":"Schrijf een bericht","simple.show":"Bekijk ideeën","simple.mapsHelp":"Maak een kaart en nodig je vrienden uit via Beheren.","simple.error":"Je idee kon niet worden gedeeld. Probeer het opnieuw.","simple.saved":"Idee gedeeld. Vernieuw om de lijst bij te werken.","simple.sharing":"Delen…"});
  Object.assign(translations.en,{"simple.maps":"Maps","simple.ideas":"Ideas","simple.board":"Share ideas","simple.select":"Map","simple.first":"Create a shared map to start sharing ideas.","simple.create":"Create map","simple.empty":"No ideas yet. What would you like to do together?","simple.example":"Try a picnic in the park","simple.add":"Share idea","simple.newmap":"New map name","simple.who":"Only members of this map can see your idea.","simple.loading":"Loading ideas…","simple.mine":"You","simple.manage":"Manage","simple.group":"Together","simple.send":"Send","simple.message":"Write a message","simple.show":"View ideas","simple.mapsHelp":"Create a map and invite friends using Manage.","simple.error":"Could not share your idea. Try again.","simple.saved":"Idea shared. Refresh to see the latest list.","simple.sharing":"Sharing…"});
  function applyLanguage() {
    document.documentElement.lang=state.language;
    for(const {node,key} of fixedText)if(node.isConnected)node.data=node.data.replace(node.data.trim(),msg(key));
    if(library.language!==state.language){library.language=state.language;renderExpansion();}
    $('#friends-panel-title').textContent=t('friends.sharedTitle');
    $('#repeat-tour').textContent=state.language==='nl'?'Rondleiding bekijken':'View tutorial';
    $$('#language-select').forEach(select=>{select.value=state.language;});
    $$('[data-i18n]').forEach(element=>{
      const value=translations[state.language]?.[element.dataset.i18n];
      if(value)element.textContent=value;
    });
    $$('[data-i18n-placeholder]').forEach(element=>{
      const value=translations[state.language]?.[element.dataset.i18nPlaceholder];
      if(value)element.setAttribute('placeholder',value);
    });
    const headingKeys={
      home:[msg('text28'),'Your places. Your kind of day.'],
      map:[msg('text28'),msg('text29')],
      saved:[msg('text2'),msg('text3')],
      discover:[t('discover.eyebrow'),t('discover.title')],
      outings:[msg('text54'),msg('text55')],
      settings:[t('settings.eyebrow'),t('nav.settings')==='Settings'?'Settings & privacy.':'Instellingen & privacy.'],
      friends:['GOOD PLACES, BETTER TOGETHER',t('friends.title')],
      profile:[t('settings.eyebrow'),t('nav.settings')],account:[t('profile.eyebrow'),t('nav.profile')]
    };
    if(state.language==='nl'){headingKeys.home=['SPOTSAVE','Voor jou'];headingKeys.map=['SPOTSAVE','Kaart'];headingKeys.saved=['JOUW VERZAMELING','Bewaarde plekken'];headingKeys.outings=['JE PLANNEN','Uitjes'];}
    const heading=headingKeys[state.page];
    if(heading){$('#page-eyebrow').textContent=heading[0];$('#page-title').textContent=heading[1];}
    syncLocationControls();
    syncSettingsControls();
    updateSpinLocationStatus();updateSpinControls();
    if(state.spinOptions.length&&!state.spinBusy)renderSpinWheel();
    if(state.spinSelectedId)renderSpinResult(state.spinOptions.find(place=>place.id===state.spinSelectedId)||null);
    renderAuthMode();
    if(state.map)renderMapMarkers();
    renderFriends();renderSharedMaps();renderSharedMapControls();
    if(state.page==='discover'){renderDiscover();renderEvents(state.eventStatusMessage);}
  }
  function syncSettingsControls() {
    ['#settings-distance','#profile-distance'].forEach(selector=>{const radius=$(selector);if(radius)radius.value=String(state.discoveryRadiusPreference);});
    const discoverRadius=$('#distance-filter');
    if(discoverRadius)discoverRadius.value=String(state.discoveryRadiusPreference);
    ['#settings-auto-refresh','#profile-auto-refresh'].forEach(selector=>{const refresh=$(selector);if(refresh)refresh.checked=state.autoRefreshDiscover;});
    ['#settings-follow-map','#profile-follow-map'].forEach(selector=>{const follow=$(selector);if(follow)follow.checked=state.followLocation;});
    const styleSelect=$('#profile-style');
    if(styleSelect)styleSelect.value=state.appStyle;
    $('#safe-visibility').value=state.accountVisibility;
    const visibilitySelect=$('#profile-visibility');
    if(visibilitySelect)visibilitySelect.value=state.accountVisibility;
    const visibilityHint=$('#profile-visibility-hint');
    if(visibilityHint)visibilityHint.textContent=state.accountVisibility==='public'
      ?(state.language==='nl'?'Iedereen kan je account zoeken; delen blijft voor vrienden.':'Anyone can find your account; sharing remains with friends.')
      :(state.language==='nl'?'Alleen vrienden kunnen je account vinden en bekijken.':'Only accepted friends can find and view your account.');
    renderFriendIdentity();
    const visibilityStat=$('#profile-visibility-stat');
    if(visibilityStat)visibilityStat.textContent=state.accountVisibility==='public'
      ?(state.language==='nl'?'Openbaar':'Public')
      :(state.language==='nl'?'Privé':'Private');
    const status=$('#settings-location-status');
    if(status)status.textContent=state.locationWatchId!==null
      ?state.locationReady?t('location.on'):t('location.waiting')
      :t('location.off');
  }
  function applyAppStyle(style='navy') {
    const allowed=['navy','blue','sage','violet','sunset','jubon'];
    state.appStyle=allowed.includes(style)?style:'navy';
    document.body.classList.remove('app-theme-navy','app-theme-blue','app-theme-sage','app-theme-violet','app-theme-sunset','app-theme-jubon');
    document.body.classList.add(`app-theme-${state.appStyle}`);
    updateThemeColor();
    savePreference('spotsave-app-style',state.appStyle);
    if(state.profile){
      const nextProfile={...state.profile,appStyle:state.appStyle};
      state.profile=nextProfile;
      try{if(verifiedId)localStorage.setItem(scopedKey('spotsave-profile'),JSON.stringify(nextProfile));}
      catch(error){console.warn('App style preference could not be persisted:',error);}
    }
  }
  function updateThemeColor(){
    const themeColor=document.querySelector('meta[name="theme-color"]');
    if(!themeColor)return;
    const mode=document.body.dataset.mode==='light'?'light':'dark';
    themeColor.content=state.appStyle==='jubon'
      ?mode==='light'?'#f5f3ed':'#111b17'
      :mode==='dark'?'#090a0f':'#f5f5f7';
  }
  function request(store,mode,action) {
    return new Promise((resolve,reject)=>{
      const tx=state.db.transaction(store,mode);
      const req=action(tx.objectStore(store));
      let result;
      req.onsuccess=()=>{result=req.result;};
      req.onerror=()=>reject(req.error||new Error('The local database request failed.'));
      tx.oncomplete=()=>resolve(result);
      tx.onerror=()=>reject(tx.error||req.error||new Error('The local database transaction failed.'));
      tx.onabort=()=>reject(tx.error||new Error('The local database transaction was cancelled.'));
    });
  }
  function dbReady() {
    return new Promise((resolve,reject)=>{
      if(!('indexedDB' in window))return reject(new Error('This browser does not support local photo storage.'));
      const opening=indexedDB.open(scopedKey(DB_NAME),DB_VERSION);
      opening.onupgradeneeded=()=>{
        const db=opening.result;
        if(!db.objectStoreNames.contains('collections'))db.createObjectStore('collections',{keyPath:'id'});
        if(!db.objectStoreNames.contains('device'))db.createObjectStore('device');
        if(!db.objectStoreNames.contains(PLACE_STORE))db.createObjectStore(PLACE_STORE,{keyPath:'id'});
        if(!db.objectStoreNames.contains(OUTING_STORE))db.createObjectStore(OUTING_STORE,{keyPath:'id'});
      };
      opening.onsuccess=()=>resolve(opening.result);
      opening.onerror=()=>reject(opening.error||new Error('Could not open local storage.'));
    });
  }
  async function loadData() {
    [library.collections,state.places,state.outings]=await Promise.all([readRecords('collections'),
      readRecords(PLACE_STORE),
      readRecords(OUTING_STORE)
    ]);
    state.places.sort((a,b)=>b.createdAt-a.createdAt);renderLibraryTools();
    renderPlaces();renderOutings();renderMapMarkers();renderFeed();renderProfile();
  }
  let clickedMapPlace=null;
  function switchPage(page) {
    if(page!=='map'){
      clickedMapPlace=null;
      $('.map-save-card').classList.add('hidden');
    }
    const previousPage=state.page;
    if(previousPage==='profile'&&page==='saved'){
      $('#saved-search').value='';
      $('#category-filter').value='';
      renderPlaces();
    }
    if(page!=='friends'&&state.socialChatFriend)closeChat();
    state.page=page;
    if(page==='home'||page==='account'||page==='friends')renderExpansion();
    $('.app-shell').classList.toggle('content-mode',page!=='home');
    $('.app-shell').classList.toggle('map-mode',page==='map');
    $$('.page').forEach(el=>el.classList.toggle('hidden',el.id!==`page-${page}`));
    $$('.nav-item[data-page]').forEach(el=>el.classList.toggle('active',el.dataset.page===(['account','settings'].includes(page)?'profile':page)));
    const titles={
      home:[msg('text28'),'Your places. Your kind of day.'],
      map:[msg('text28'),msg('text29')],
      saved:[msg('text2'),msg('text3')],
      discover:['REAL PLACES AROUND YOU','Something good is nearby.'],
      outings:[msg('text54'),msg('text55')],
      settings:[msg('text62'),'Settings & privacy.'],
      friends:['GOOD PLACES, BETTER TOGETHER','Bring your people along.'],
      profile:[t('settings.eyebrow'),t('nav.settings')],account:[t('profile.eyebrow'),t('nav.profile')]
    };
    $('#page-eyebrow').textContent=titles[page][0];
    $('#page-title').textContent=titles[page][1];
    applyLanguage();
    if(page==='map'){
      window.scrollTo({top:0,behavior:'instant'});
      $('.main-area').scrollTop=0;
      if(!state.mapInitialized)initMap();
    }
    if((page==='map'||page==='home')&&state.map)window.setTimeout(()=>{
      state.map.invalidateSize();
      if(page==='map')renderMapMarkers();
    },80);
    if(page==='profile'){
      renderProfile();
      if(previousPage==='saved'||previousPage==='outings'){
        $('#profile-view-'+previousPage).focus({preventScroll:true});
        $('#profile-view-'+previousPage).scrollIntoView({block:'center'});
      }
    }
    if(page==='saved'||page==='outings'){
      const back=$('#page-'+page+' .collection-back');
      back.focus({preventScroll:true});
      back.scrollIntoView({block:'start',behavior:'instant'});
      window.scrollTo({top:0,behavior:'instant'});
    }
    if(page!=='friends')$('.friend-feed').hidden=true;
    if(page==='friends')friendScreen('list');
    if(page==='friends'&&state.socialUser){void refreshSharedMaps();refreshRequests();void loadOverview();void loadCards().catch(showProblem);}
    if(page==='map')renderSharedMapControls();
    if((page==='map'||page==='discover')&&!state.discoverController&&(!state.discoverLoadedAt||Date.now()-state.discoverLoadedAt>300000))findDiscover();
  }
  function addBaseMap(map) {
    // Limit the referrer exception to public tiles. Never include a path or query.
    map.attributionControl.setPrefix(false);
    return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,keepBuffer:2,updateWhenIdle:true,updateWhenZooming:false,
      referrerPolicy:'strict-origin',
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
    }).addTo(map);
  }
  function initMap() {
    if(state.mapInitialized)return;
    state.mapInitialized=true;
    if(!window.L){
      $('#map-error').classList.remove('hidden');
      $('#map').setAttribute('aria-label','Map unavailable. Search for a place or use your current location.');
      return;
    }
    const initialCenter=state.discoverCenter||state.currentPosition||state.selected;
    state.map=L.map('map',{zoomControl:false,scrollWheelZoom:true})
      .setView(initialCenter?[initialCenter.lat,initialCenter.lng]:[20,0],initialCenter?13:2);
    addBaseMap(state.map);
    L.control.zoom({position:'bottomright'}).addTo(state.map);
    state.map.on('click',event=>{
      state.followLocation=false;
      syncSettingsControls();
      state.selected={lat:event.latlng.lat,lng:event.latlng.lng,name:msg('text178'),address:msg('text179'),source:'map'};
      clickedMapPlace=state.selected;
      updateSelection();drawSelectedMarker();reverseGeocode(state.selected);
      if(!state.activeSharedMap&&(state.page==='discover'||state.page==='map')){
        clearTimeout(library.mapSearch);
        library.mapSearch=setTimeout(()=>{if(state.selected?.source==='map'&&!state.activeSharedMap)void findDiscover();},230);
      }
    });
    state.map.on('dragstart',()=>{state.followLocation=false;syncSettingsControls();});
    state.map.on('moveend zoomend',()=>{
      window.clearTimeout(state.mapRenderTimer);
      state.mapRenderTimer=window.setTimeout(renderMapMarkers,80);
    });
    state.map.on('tileerror',()=>$('#map-error').classList.remove('hidden'));
    state.map.on('tileload',()=>$('#map-error').classList.add('hidden'));
    renderMapMarkers();
    if(state.currentPosition)updateUserMarker(state.currentPosition,state.currentAccuracy);
    if(state.selected)drawSelectedMarker();
    window.requestAnimationFrame(()=>state.map?.invalidateSize());
  }
  function markerIcon(kind='saved',photoUrl='') {
    if((kind==='saved'||kind==='shared')&&photoUrl){
      return L.divIcon({className:'',html:`<div class="custom-marker ${kind} has-photo"><img src="${escapeHtml(photoUrl)}" alt=""><span aria-hidden="true"></span></div>`,iconSize:[36,36],iconAnchor:[18,18]});
    }
    if(state.markerIcons.has(kind))return state.markerIcons.get(kind);
    const symbol=kind==='selected'?'⌖':kind==='discover'?'✳':kind==='event'?'♪':kind==='user'?'●':kind==='shared'?'✦':'•';
    const icon=L.divIcon({className:'',html:`<div class="custom-marker ${kind}"><span>${symbol}</span></div>`,iconSize:[30,36],iconAnchor:[15,34]});
    state.markerIcons.set(kind,icon);
    return icon;
  }
  function savedMarkerPhotoUrl(place) {
    const id=String(place.id),cached=state.markerPhotoUrls.get(id);
    if(place.photo instanceof Blob){
      if(cached?.photo===place.photo)return cached.url;
      if(cached)URL.revokeObjectURL(cached.url);
      const url=URL.createObjectURL(place.photo);
      state.markerPhotoUrls.set(id,{photo:place.photo,url});
      return url;
    }
    if(cached){URL.revokeObjectURL(cached.url);state.markerPhotoUrls.delete(id);}
    return safeExternalUrl(place.imageUrl)||'';
  }
  function syncMapMarkerLayer(markerMap,places,kind,onSelect=id=>openDetail(id)) {
    const activeIds=new Set();
    places.forEach(place=>{
      if(!Number.isFinite(place.lat)||!Number.isFinite(place.lng))return;
      const id=String(place.id);
      activeIds.add(id);
      const photoUrl=kind==='saved'?savedMarkerPhotoUrl(place):kind==='shared'?place.photoUrl:'';
      let marker=markerMap.get(id);
      if(!marker) {
        marker=L.marker([place.lat,place.lng],{icon:markerIcon(kind,photoUrl)}).addTo(state.map);
        marker._spotsavePhotoUrl=photoUrl;
        marker.bindTooltip(escapeHtml(place.name),{direction:'top',offset:[0,-29]});
        marker.on('click',()=>onSelect(place.id));
        markerMap.set(id,marker);
        return;
      }
      if(marker._spotsavePhotoUrl!==photoUrl){marker.setIcon(markerIcon(kind,photoUrl));marker._spotsavePhotoUrl=photoUrl;}
      const point=marker.getLatLng();
      if(point.lat!==place.lat||point.lng!==place.lng)marker.setLatLng([place.lat,place.lng]);
      const name=escapeHtml(place.name);
      if(marker.getTooltip()?.getContent()!==name)marker.setTooltipContent(name);
    });
    markerMap.forEach((marker,id)=>{
      if(activeIds.has(id))return;
      marker.remove();
      markerMap.delete(id);
      if(kind==='saved'){
        const cached=state.markerPhotoUrls.get(id);
        if(cached){URL.revokeObjectURL(cached.url);state.markerPhotoUrls.delete(id);}
      }
    });
  }
  function renderMapMarkers() {
    pruneExpiredEvents();
    if(!state.map)return;
    const size=state.map.getSize();
    if(!size.x||!size.y)return;
    const bounds=state.map.getBounds().pad(0.25);
    const visible=places=>places.filter(place=>Number.isFinite(place.lat)&&Number.isFinite(place.lng)&&bounds.contains([place.lat,place.lng]));
    syncMapMarkerLayer(state.markers,state.activeSharedMap?[]:visible(state.places),'saved');
    syncMapMarkerLayer(state.discoverMarkers,state.activeSharedMap?[]:visible(state.discover).slice(0,200),'discover');
    syncMapMarkerLayer(state.eventMarkers,state.activeSharedMap?[]:visible(state.events),'event');
    syncMapMarkerLayer(state.sharedMapMarkers,visible(state.activeSharedMap?.places||[]),'shared',openSharedPlaceDetails);
    const nearbyStatus=$('#map-nearby-status');
    if(state.activeSharedMap){
      nearbyStatus.textContent=state.activeSharedMap.name+' · '+t('trip.tap');
      return;
    }
    const fileModeNotice=location.protocol==='file:'&&state.discoverSource==='OpenStreetMap search'
      ?(state.language==='nl'?' · Open via localhost/HTTPS voor alle kaartveldjes':' · Use localhost/HTTPS for full mapped sports-field data'):'';
    if(nearbyStatus)nearbyStatus.textContent=state.discover.length||state.events.length||state.activeSharedMap?.places?.length
      ?`${state.discover.length} nearby places · ${state.events.length} events${state.activeSharedMap?` · ${state.activeSharedMap.places.length} trip spots`:''} · tap a pin for details and directions${fileModeNotice}`
      :state.discoverLoading?t('map.nearbyHint')
        :state.discoverError
          ?(state.language==='nl'?'Plekken konden niet worden geladen. Tik op “Zoek leuke dingen” om opnieuw te proberen.':'Places could not load. Tap “Find things to do” to retry.')
          :(state.language==='nl'?'Nog geen plekken gevonden. Tik op “Zoek leuke dingen” om opnieuw te proberen.':'No nearby places found yet. Tap “Find things to do” to retry.');
  }
  function focusMapOnNearbyPlaces() {
    if(!state.map||state.activeSharedMap)return;
    const points=[...state.discover,...state.events]
      .filter(place=>Number.isFinite(place.lat)&&Number.isFinite(place.lng))
      .map(place=>[place.lat,place.lng]);
    if(state.currentPosition)points.push([state.currentPosition.lat,state.currentPosition.lng]);
    if(points.length>1)state.map.fitBounds(points,{paddingTopLeft:[45,88],paddingBottomRight:[45,105],maxZoom:14});
    else if(points.length===1)state.map.setView(points[0],15);
  }
  function drawSelectedMarker() {
    if(!state.map)return;
    if(state.selectedMarker)state.selectedMarker.remove();
    state.selectedMarker=null;
    if(!state.selected||state.selected.source==='current')return;
    state.selectedMarker=L.marker([state.selected.lat,state.selected.lng],{icon:markerIcon('selected')}).addTo(state.map);
  }
  function updateSelection() {
    $('.map-save-card').classList.toggle('hidden',!clickedMapPlace||state.selected!==clickedMapPlace||state.page!=='map');
    const selected=state.selected;
    $('#selection-title').textContent=selected?selected.name:t('map.saveTitle');
    $('#selection-subtitle').textContent=selected?(selected.address||`${selected.lat.toFixed(5)}, ${selected.lng.toFixed(5)}`):t('map.saveHint');
    $('#map-caption').textContent=selected?t('map.placeSelected'):t('map.explore');
    renderSharedMapControls();
  }
  async function reverseGeocode(place) {
    try {
      const url=new URL('https://nominatim.openstreetmap.org/reverse');
      url.search=new URLSearchParams({format:'jsonv2',lat:String(place.lat),lon:String(place.lng),zoom:'18'});
      const response=await fetch(url,{headers:{'Accept-Language':navigator.language||'en'}});
      if(!response.ok)throw new Error('Address lookup is unavailable.');
      const result=await response.json();
      if(state.selected!==place)return;
      const address=result.name||result.address?.suburb||result.address?.town||result.address?.city||result.display_name?.split(',').slice(0,2).join(',');
      if(address){
        if(place.source==='map')place.name=address;
        place.address=result.display_name||address;
        updateSelection();
      }
    }catch(error){console.info('Reverse geocoding unavailable:',error.message);}
  }
  function locateUser() {
    const epoch=state.locationEpoch;
    if(document.hidden||!verifiedId)return Promise.reject(Error('Open SpotSave om je locatie te gebruiken.'));
    if(state.locationRequest)return state.locationRequest;
    state.locationRequest=new Promise((resolve,reject)=>{
      if(!navigator.geolocation)return reject(new Error('Location is not available in this browser.'));
      navigator.geolocation.getCurrentPosition(position=>{
        if(document.hidden||epoch!==state.locationEpoch)return reject(Error('Locatie gestopt.'));
        state.currentPosition={lat:position.coords.latitude,lng:position.coords.longitude};
        state.currentAccuracy=position.coords.accuracy||0;
        if(state.map)updateUserMarker(state.currentPosition,state.currentAccuracy);
        if(state.followLocation&&state.map)state.map.setView([state.currentPosition.lat,state.currentPosition.lng],15);
        if(state.selected?.source==='current'){
          state.selected={...state.currentPosition,name:t('location.label'),address:t('location.label'),source:'current'};
          updateSelection();
        }
        resolve(state.currentPosition);
      },error=>{
        const messages={
          1:'Location permission was denied. Allow location access in your browser, or select a spot on the map.',
          2:'Your location could not be determined. Try again or select a spot on the map.',
          3:'Location lookup took too long. Try again or select a spot on the map.'
        };
        reject(new Error(messages[error.code]||'Could not get your location.'));
      },{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
    });
    const request=state.locationRequest;
    request.then(()=>{if(state.locationRequest===request)state.locationRequest=null;},()=>{if(state.locationRequest===request)state.locationRequest=null;});
    return request;
  }
  async function locateAndCenter() {
    const position=await locateUser();
    state.followLocation=true;
    if(state.map){
      state.map.setView([position.lat,position.lng],15);
      updateUserMarker(position,state.currentAccuracy);
    }
    state.selected={...position,name:msg('text176'),address:'Current location',source:'current'};
    updateSelection();drawSelectedMarker();
    if(state.page==='map'||state.page==='discover')void findDiscover();
    return position;
  }
  function updateUserMarker(position,accuracy=0) {
    if(!state.map)return;
    const locationColor=state.appStyle==='jubon'?'#d7b875':'#3182f6';
    const radius=Number.isFinite(accuracy)?Math.max(0,accuracy):0;
    if(state.userAccuracyCircle)state.userAccuracyCircle.setLatLng([position.lat,position.lng]).setRadius(radius).setStyle({color:locationColor,fillColor:locationColor});
    else if(radius)state.userAccuracyCircle=L.circle([position.lat,position.lng],{radius,color:locationColor,weight:1,opacity:.35,fillColor:locationColor,fillOpacity:.1,interactive:false}).addTo(state.map);
    if(state.userMarker)state.userMarker.setLatLng([position.lat,position.lng]).setStyle({color:'#fff',fillColor:locationColor});
    else {
      state.userMarker=L.circleMarker([position.lat,position.lng],{radius:8,color:'#fff',weight:3,fillColor:locationColor,fillOpacity:1,className:'user-location-dot'}).addTo(state.map);
      state.userMarker.bindTooltip(msg('text174'));
    }
  }
  function syncLocationControls() {
    const enabled=state.locationWatchId!==null;
    const status=enabled?(state.locationReady?t('location.on'):t('location.waiting')):t('location.off');
    const toggleText=enabled?t('location.turnOff'):t('location.turnOn');
    ['#home-location-status','#profile-location-status'].forEach(selector=>{const element=$(selector);if(element)element.textContent=status;});
    ['#home-location-toggle','#profile-location-toggle','#map-live-location','#settings-location-toggle'].forEach(selector=>{const element=$(selector);if(element)element.textContent=toggleText;});
    ['#home-location-toggle','#profile-location-toggle','#map-live-location','#settings-location-toggle'].forEach(selector=>{const element=$(selector);if(element)element.setAttribute('aria-pressed',String(enabled));});
    const indicator=$('#map-location-dot');
    if(indicator){indicator.classList.toggle('is-active',state.locationReady);indicator.title=status;}
    const recenter=$('#map-recenter');
    if(recenter){recenter.title=t('map.recenter');recenter.setAttribute('aria-label',t('map.recenter'));}
    syncSettingsControls();
  }
  function startLiveLocation(ask=true) {
    if(document.hidden||!verifiedId)return;
    if(ask&&!confirm('Je positie volgen terwijl SpotSave zichtbaar is? Kaartdiensten ontvangen je zoekgebied. Je kunt dit altijd uitzetten.'))return;
    savePreference('spotsave-live-location','on');
    if(state.locationWatchId!==null)return;
    if(!navigator.geolocation){toast('Live location is not available in this browser.',true);return;}
    state.followLocation=true;
    $('#home-location-status').textContent=t('location.waiting');
    $('#profile-location-status').textContent=t('location.waiting');
    state.locationWatchId=navigator.geolocation.watchPosition(position=>{
      if(document.hidden||state.locationWatchId===null)return;
      const current={lat:position.coords.latitude,lng:position.coords.longitude};
      const previous=state.currentPosition;
      state.currentPosition=current;
      state.currentAccuracy=position.coords.accuracy||0;
      updateSpinLocationStatus();
      state.locationReady=true;
      updateUserMarker(current,state.currentAccuracy);
      if(state.followLocation&&state.map&&!state.activeSharedMap){
        const point=L.latLng(current.lat,current.lng);
        if(!previous)state.map.setView(point,15);
        else if(distance(previous,current)>0.02)state.map.panTo(point,{animate:true,duration:.45});
      }
      if(!state.selected||state.selected.source==='current'){
        state.selected={...current,name:t('location.label'),address:t('location.label'),source:'current'};
        updateSelection();
      }
      if(state.autoRefreshDiscover&&(state.page==='discover'||state.page==='map')&&previous&&distance(previous,current)>0.5&&Date.now()-state.discoverLoadedAt>60000)findDiscover(true);
      syncLocationControls();
    },error=>{
      const message=error.code===1?'Location permission was denied. Allow location access in your browser settings.':error.code===2?'Your location could not be determined. Try again in a moment.':'Live location timed out. Check your device location settings.';
      if(error.code===1){
        navigator.geolocation.clearWatch(state.locationWatchId);
        state.locationWatchId=null;

      }
      syncLocationControls();
      $('#home-location-status').textContent=message;
      $('#profile-location-status').textContent=message;
      toast(message,true);
    },{enableHighAccuracy:true,maximumAge:5000,timeout:20000});

    syncLocationControls();
  }
  function stopLiveLocation() {
    savePreference('spotsave-live-location','off');
    state.currentPosition=null;
    state.currentAccuracy=0;
    state.locationEpoch=(state.locationEpoch||0)+1;
    if(state.locationWatchId!==null)navigator.geolocation?.clearWatch(state.locationWatchId);
    state.locationWatchId=null;
    state.locationReady=false;
    state.followLocation=false;
    if(state.userMarker){state.userMarker.remove();state.userMarker=null;}
    if(state.userAccuracyCircle){state.userAccuracyCircle.remove();state.userAccuracyCircle=null;}
    if(state.selected?.source==='current'){state.selected=null;updateSelection();if(state.selectedMarker){state.selectedMarker.remove();state.selectedMarker=null;}}
    syncSettingsControls();

    syncLocationControls();
  }
  function toggleLiveLocation() {
    if(state.locationWatchId!==null)stopLiveLocation();
    else startLiveLocation();
  }
  async function searchPlaces(query) {
    const results=$('#search-results');
    if(state.searchController)state.searchController.abort();
    if(query.trim().length<3){results.classList.add('hidden');return;}
    const controller=new AbortController();state.searchController=controller;
    results.innerHTML='<div class="search-result"><span>'+msg('text100')+'</span></div>';
    results.classList.remove('hidden');
    try{
      let matches=[];
      try {
        const url=new URL('https://nominatim.openstreetmap.org/search');
        url.search=new URLSearchParams({q:query,format:'jsonv2',addressdetails:'1',limit:'8','accept-language':navigator.language||'en'});
        const response=await fetch(url,{headers:{Accept:'application/json','Accept-Language':navigator.language||'en'},signal:controller.signal});
        if(response.ok)matches=await response.json();
      } catch(error) {
        if(error.name==='AbortError')throw error;
      }
      if(!Array.isArray(matches)||!matches.length){
        const url=new URL('https://photon.komoot.io/api/');
        url.search=new URLSearchParams({q:query,lang:(navigator.language||'en').split('-')[0],limit:'8'});
        const response=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal});
        if(!response.ok)throw new Error('Place search is unavailable right now.');
        const data=await response.json();
        matches=(Array.isArray(data.features)?data.features:[]).flatMap(feature=>{
          const properties=feature.properties||{},coordinates=feature.geometry?.coordinates||[];
          const lat=Number(coordinates[1]),lng=Number(coordinates[0]);
          if(!Number.isFinite(lat)||!Number.isFinite(lng)||!properties.name)return[];
          const address=[properties.name,properties.locality,properties.city,properties.state,properties.country].filter((value,index,all)=>value&&all.indexOf(value)===index).join(', ');
          return[{name:properties.name,display_name:address,lat:String(lat),lon:String(lng),osm_type:properties.osm_type==='R'?'relation':properties.osm_type==='W'?'way':'node',osm_id:properties.osm_id,addresstype:properties.type||properties.osm_value||'place',address:{city:properties.city||properties.locality||'',state:properties.state||'',country:properties.country||''}}];
        });
      }
      results.replaceChildren();
      if(!matches.length){results.innerHTML='<div class="search-result"><span>'+msg('text101')+'</span></div>';return;}
      sortNominatimResults(matches,query).forEach(item=>{
        const button=document.createElement('button');button.className='search-result';
        button.innerHTML=`<strong>${escapeHtml(item.name||item.display_name.split(',')[0])}</strong><span>${escapeHtml(item.display_name)}</span>`;
        button.addEventListener('click',()=>{
          state.selected={lat:Number(item.lat),lng:Number(item.lon),name:item.name||item.display_name.split(',')[0],address:item.display_name,source:'search',discoverAreaId:nominatimAreaId(item)};
          if(state.map)state.map.setView([state.selected.lat,state.selected.lng],16);
          drawSelectedMarker();updateSelection();results.classList.add('hidden');$('#place-search').value=state.selected.name;$('#spin-location-input').value=state.selected.name;updateSpinLocationStatus();
          if(state.page==='discover'||state.page==='map')findDiscover();
        });
        results.append(button);
      });
    }catch(error){if(error.name!=='AbortError')results.innerHTML=`<div class="search-result"><span>${escapeHtml(error.message)}</span></div>`;}
    finally{if(state.searchController===controller)state.searchController=null;}
  }
  async function saveFlow(preferCurrentLocation=false) {
    if(state.saveBusy)return;
    state.saveBusy=true;
    try{
      if(preferCurrentLocation||!state.selected)await locateAndCenter();
      if(!state.selected||!Number.isFinite(state.selected.lat)||!Number.isFinite(state.selected.lng))throw new Error('Select a place on the map or allow location access first.');
      await openCamera(true);
    }catch(error){toast(error.message,true);}
    finally{state.saveBusy=false;}
  }
  function stopCamera() {
    if(state.stream)state.stream.getTracks().forEach(track=>track.stop());
    state.stream=null;$('#camera-video').srcObject=null;
  }
  function setCameraButtons(stage) {
    const hasVideo=Boolean(state.stream);
    $('#capture-button').classList.toggle('hidden',!hasVideo||stage!=='live');
    $('#capture-button').disabled=false;
    $('#confirm-save').classList.toggle('hidden',stage!=='review');
    $('#retake-photo').classList.toggle('hidden',stage!=='review');
    $('#save-no-photo').classList.toggle('hidden',stage!=='unavailable');
    $('#save-no-photo').textContent=state.replacingId?'Keep existing photo':msg('text89');
    $('#upload-label').classList.toggle('hidden',stage!=='unavailable'&&stage!=='review');
    $('#camera-flip').classList.toggle('hidden',!hasVideo);
    $('#camera-loading').classList.toggle('hidden',stage!=='loading');
    $('#camera-place-fields').classList.toggle('hidden',Boolean(state.replacingId)||!['review','unavailable'].includes(stage));
  }
  function cameraMessage(title,body) {
    const message=$('#camera-message');
    message.innerHTML=`<strong>${escapeHtml(title)}</strong>${escapeHtml(body)}`;
    message.classList.remove('hidden');
  }
  async function openCamera(autoCapture=false) {
    const requestId=++state.cameraRequestId;
    state.cameraAutoCapture=autoCapture;
    const previousPreview=$('#photo-preview').src;
    if(previousPreview.startsWith('blob:'))URL.revokeObjectURL(previousPreview);
    $('#photo-preview').removeAttribute('src');
    $('#photo-upload').value='';
    $('#camera-modal').classList.remove('hidden');
    $('#camera-place-name').textContent=state.selected.name||state.selected.address||'Selected place';
    $('#camera-name').value=state.selected.name||state.selected.address||'';
    $('#camera-category').value=state.selected.category||'Other';
    $('#camera-note').value=state.selected.note||'';
    $('#camera-message').classList.add('hidden');$('#photo-preview').classList.add('hidden');
    $('#camera-video').classList.remove('hidden');$('#countdown').classList.add('hidden');
    $('#camera-loading').classList.remove('hidden');state.capturedBlob=null;state.cameraStage='loading';setCameraButtons('loading');
    if(!navigator.mediaDevices?.getUserMedia){
      state.cameraStage='unavailable';$('#camera-loading').classList.add('hidden');
      cameraMessage('Camera unavailable','This browser cannot access a camera here. Choose an existing photo or save the place without one.');
      setCameraButtons('unavailable');return;
    }
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:state.facing},width:{ideal:1280},height:{ideal:960}},audio:false});
      if(document.hidden||requestId!==state.cameraRequestId){stream.getTracks().forEach(track=>track.stop());return;}
      state.stream=stream;
      const video=$('#camera-video');video.srcObject=state.stream;await video.play();
      state.cameraStage='live';$('#camera-loading').classList.add('hidden');$('#camera-message').classList.add('hidden');setCameraButtons('live');
      if(state.cameraAutoCapture)runCountdown();
    }catch(error){
      if(requestId!==state.cameraRequestId)return;
      state.cameraStage='unavailable';$('#camera-loading').classList.add('hidden');
      const denied=error.name==='NotAllowedError'||error.name==='SecurityError';
      cameraMessage(denied?'Camera permission needed':'Couldn’t open the camera',denied?'Allow camera access in your browser settings, then try again. You can choose a photo or save without one.':'Check that your camera is available and not being used by another app. You can choose a photo or save without one.');
      setCameraButtons('unavailable');
    }
  }
  async function flipCamera() {
    if(!state.stream)return;
    const autoCapture=state.cameraAutoCapture;
    state.facing=state.facing==='environment'?'user':'environment';stopCamera();await openCamera(autoCapture);
  }
  function runCountdown() {
    if(state.cameraStage!=='live')return;
    state.cameraStage='countdown';$('#capture-button').disabled=true;$('#capture-button').classList.add('hidden');
    const el=$('#countdown');let count=3;
    const tick=()=>{
      if(state.cameraStage!=='countdown')return;
      if(count===0){el.textContent='';el.classList.add('hidden');capturePhoto();return;}
      el.textContent=String(count--);el.classList.remove('hidden');el.style.animation='none';void el.offsetWidth;el.style.animation='';
      window.setTimeout(tick,800);
    };
    tick();
  }
  async function capturePhoto() {
    const video=$('#camera-video');
    if(!state.stream||!video.videoWidth||!video.videoHeight){
      state.cameraStage='unavailable';cameraMessage('Capture didn’t work','The camera didn’t provide a photo. Try again or continue without one.');setCameraButtons('unavailable');return;
    }
    try{
      const canvas=$('#capture-canvas'),scale=Math.min(1,1600/video.videoWidth);
      canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
      state.capturedBlob=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('The photo could not be created.')),'image/jpeg',.88));
      $('#photo-preview').src=URL.createObjectURL(state.capturedBlob);$('#photo-preview').classList.remove('hidden');
      video.classList.add('hidden');stopCamera();state.cameraStage='review';setCameraButtons('review');
    }catch(error){
      state.cameraStage='unavailable';cameraMessage('Capture didn’t work',error.message||'The photo could not be saved. Try again or continue without one.');setCameraButtons('unavailable');
    }
  }
  async function uploadPhoto(file) {
    if(!file)return;
    if(!file.type.startsWith('image/')){toast('Choose an image file to add a photo.',true);return;}
    if(file.size>20*1024*1024){toast('That photo is over 20 MB. Choose a smaller image.',true);return;}
    const requestId=++state.cameraRequestId;
    try{file=await prepareSharedPhoto(file);}catch{toast("Kies een geldige JPEG, PNG of WebP tot 20 MB.",true);return;}
    if(requestId!==state.cameraRequestId)return;
    stopCamera();state.capturedBlob=file;$('#photo-preview').src=URL.createObjectURL(file);
    $('#photo-preview').classList.remove('hidden');$('#camera-video').classList.add('hidden');$('#camera-message').classList.add('hidden');
    state.cameraStage='review';setCameraButtons('review');
  }
  function hideCamera() {
    state.cameraRequestId++;
    stopCamera();
    const url=$('#photo-preview').src;if(url.startsWith('blob:'))URL.revokeObjectURL(url);
    $('#photo-preview').removeAttribute('src');$('#camera-modal').classList.add('hidden');
    $('#countdown').classList.add('hidden');state.cameraStage='closed';state.replacingId=null;
  }
  async function persistSelected(withPhoto=true) {
    if(state.saveBusy)return;
    if(!state.selected||!Number.isFinite(state.selected.lat)||!Number.isFinite(state.selected.lng)){toast('A valid location is required to save a place.',true);return;}
    if(withPhoto&&!state.capturedBlob){toast('No photo is ready to save. Choose a photo or save without one.',true);return;}
    state.saveBusy=true;
    const selected=state.selected;
    try{
      if(state.replacingId){
        if(!withPhoto){hideCamera();toast('Your existing photo was kept.');return;}
        const existing=state.places.find(place=>place.id===state.replacingId);
        if(!existing)throw new Error('This saved place is no longer available.');
        existing.photo=state.capturedBlob;
        existing.photoUpdatedAt=Date.now();
        await writeRecord(PLACE_STORE,'put',existing);
        const id=existing.id;
        renderPlaces();hideCamera();toast(msg('text150'));openDetail(id);
        return;
      }
      const id=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const cameraOpen=!$('#camera-modal').classList.contains('hidden');
      const enteredName=cameraOpen?$('#camera-name').value.trim():'';
      const place={id,name:enteredName||selected.name||selected.address||`Saved spot near ${selected.lat.toFixed(3)}, ${selected.lng.toFixed(3)}`,lat:selected.lat,lng:selected.lng,address:selected.address||'',category:cameraOpen?$('#camera-category').value:(selected.category||'Other'),note:cameraOpen?$('#camera-note').value.trim():(selected.note||''),favorite:false,createdAt:Date.now(),photo:withPhoto?state.capturedBlob:null,photoCreditUrl:selected.photoCreditUrl||'',source:selected.source||'map',eventId:selected.eventId||'',eventStartsAt:selected.eventStartsAt||'',eventEndsAt:selected.eventEndsAt||'',eventLocalDate:selected.eventLocalDate||'',eventLocalTime:selected.eventLocalTime||'',eventTimezone:selected.eventTimezone||'',eventVenue:selected.eventVenue||'',eventUrl:selected.eventUrl||'',imageUrl:selected.imageUrl||''};
      await writeRecord(PLACE_STORE,'add',place);
      state.places.unshift(place);state.capturedBlob=null;renderPlaces();renderMapMarkers();hideCamera();state.selected=null;updateSelection();switchPage('saved');
      toast(withPhoto?'Place and photo saved to your atlas.':'Place saved to your atlas.');openDetail(place.id);
    }catch(error){console.error('Could not save the place:',error);toast(`Couldn't save this place: ${error.message||'local storage failed'}`,true);}
    finally{state.saveBusy=false;}
  }
  function imageMarkup(place) {
    const image=place.photo?`<img src="${URL.createObjectURL(place.photo)}" alt="${escapeHtml(place.name)}" loading="lazy">`:place.imageUrl?`<img src="${escapeHtml(safeExternalUrl(place.imageUrl))}" alt="${escapeHtml(place.name)}" loading="lazy" referrerpolicy="no-referrer">`:'<div class="image-fallback">⌖</div>';
    return `<div class="place-image">${image}<button class="favorite-button${place.favorite?' is-favorite':''}" data-favorite="${escapeHtml(place.id)}" aria-label="${place.favorite?'Remove from':'Add to'} favorites">${place.favorite?'♥':'♡'}</button></div>`;
  }
  function revokeImages(root) {
    $$('img',root).forEach(img=>{if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);});
  }
  function renderPlaces() {
    const savedCount=$('#saved-count');
    if(savedCount)savedCount.textContent=String(state.places.length);
    $('#collection-count').textContent=state.places.length+' '+msg('places');
    const recent=$('#recent-list');revokeImages(recent);recent.replaceChildren();
    if(!state.places.length)recent.innerHTML='<div class="recent-placeholder">Your favorite corners of the world will show up here.</div>';
    state.places.slice(0,3).forEach(place=>{
      const row=document.createElement('button');row.className='recent-row';row.style.cssText='border:0;background:transparent;padding:0;text-align:left;width:100%';
      row.innerHTML=`${place.photo?`<img class="recent-thumb" src="${URL.createObjectURL(place.photo)}" alt="">`:'<div class="recent-thumb" style="display:grid;place-items:center;color:#82907f;font-size:22px">⌖</div>'}<span class="recent-info"><strong>${escapeHtml(place.name)}</strong><span>${escapeHtml(place.address||timeLabel(place.createdAt))}</span></span><span class="recent-arrow">→</span>`;
      row.addEventListener('click',()=>openDetail(place.id));recent.append(row);
    });
    const categorySelect=$('#category-filter');
    for(const p of state.places)if(p.category&&![...categorySelect.options].some(o=>o.value===p.category))categorySelect.add(new Option(p.category,p.category));
    const query=($('#saved-search').value||'').trim().toLowerCase(),category=$('#category-filter').value;
    const visible=libraryFilter(state.places.filter(place=>(!query||[place.name,place.address,place.category,place.note].join(' ').toLowerCase().includes(query))&&(!category||place.category===category)));
    const grid=$('#saved-grid');revokeImages(grid);grid.classList.toggle('list-view',state.savedView==='list');grid.replaceChildren();
    renderSelection();const more=$('#library-more');more.replaceChildren();if(visible.length>library.limit)more.append(action(msg('more'),()=>{library.limit+=24;renderPlaces();}));
    visible.slice(0,library.limit).forEach(place=>{
      const card=document.createElement('article');card.className='place-card';card.setAttribute('tabindex','0');
      card.innerHTML=`${imageMarkup(place)}<div class="place-card-body"><h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(place.address||place.category)}</p><div class="place-card-meta"><span>${escapeHtml(place.category)}</span><span>${timeLabel(place.createdAt)}</span></div><div class="saved-card-actions"><button class="text-link" type="button" data-edit-saved="${escapeHtml(place.id)}">${state.language==='nl'?'Bewerken':'Edit'}</button><span>${state.language==='nl'?'Tik voor details':'Tap for details'}</span></div></div>`;
      card.addEventListener('click',event=>{if(!event.target.closest('[data-favorite],[data-edit-saved]'))openDetail(place.id);});
      card.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.target.closest('button,a'))openDetail(place.id);});
      savedActions(card,place);grid.append(card);
    });
    $('#saved-empty').classList.toggle('hidden',state.places.length!==0);
    grid.classList.toggle('hidden',state.places.length===0);
    if(state.places.length&&!visible.length)grid.innerHTML='<div class="inline-status">'+msg('text102')+'</div>';
    renderFeed();renderProfile();
  }
  function renderProfile() {
    const name=state.socialProfile?.display_name||state.profile.name||'Your little atlas';
    const bio=state.profile.bio||'A personal collection of places to keep.';
    document.documentElement.style.setProperty('--profile-accent',state.profile.accent||DEFAULT_PROFILE_ACCENT);
    $('#profile-name-display').textContent=name;
    $('#settings-name').textContent=name;
    renderProfileAvatar($('#settings-avatar'),name);renderHome();
    $('#profile-bio-display').textContent=bio;
    renderProfileAvatar($('#profile-avatar'),name);
    $('#profile-place-count').textContent=String(state.places.length);
    $('#profile-outing-count').textContent=String(state.outings.length);
    const visibilityStat=$('#profile-visibility-stat');
    if(visibilityStat)visibilityStat.textContent=state.socialUser
      ?(state.accountVisibility==='public'?(state.language==='nl'?'Openbaar':'Public'):(state.language==='nl'?'Privé':'Private'))
      :(state.language==='nl'?'Privé':'Private');
    $('.profile-account-card')?.classList.toggle('hidden',!state.socialUser);
    const accountLabel=$('#social-account-label');
    if(accountLabel&&state.socialUser)accountLabel.textContent=`${state.socialUser.email||state.socialProfile?.username||'SpotSave member'}${state.socialProfile?.username?` · @${state.socialProfile.username}`:''}`;
    syncSettingsControls();
    const chip=$('.profile-chip');
    if(chip){
      $('strong',chip).textContent=name;
      $('small',chip).textContent=state.socialUser
        ?(state.accountVisibility==='public'?(state.language==='nl'?'Openbaar account':'Public account'):(state.language==='nl'?'Privé account':'Private account'))
        :'Saved on this device';
      renderProfileAvatar($('.avatar',chip),name);
    }
  }
  function renderProfileAvatar(element,name) {
    if(!element)return;
    const initial=name.trim().charAt(0).toUpperCase()||'S';
    if(!state.profile.avatar){element.textContent=initial;return;}
    const image=document.createElement('img');
    image.src=state.profile.avatar;
    image.alt='';
    image.addEventListener('error',()=>{element.textContent=initial;},{once:true});
    element.replaceChildren(image);
  }
  function renderFeed() {
    const feed=$('#feed-list');
    if(!feed)return;
    const profileName=state.socialProfile?.display_name||state.profile.name||'SpotSave member';
    revokeImages(feed);feed.replaceChildren();
    if(!state.places.length){
      feed.innerHTML='<div class="feed-empty"><div class="empty-illustration">⌖</div><h3>'+t("welcome.11")+'</h3><p>'+t("welcome.12")+'</p><button class="button button-primary" data-page="map">'+t("welcome.13")+'</button></div>';
      feed.querySelector('[data-page="map"]')?.addEventListener('click',()=>switchPage('map'));
      return;
    }
    const memoryLimit=library.memoryLimit||8;
    state.places.slice(0,memoryLimit).forEach(place=>{
      const card=document.createElement('article');
      card.className='feed-card';
      const image=place.photo?`<img src="${URL.createObjectURL(place.photo)}" alt="${escapeHtml(place.name)}">`:'<div class="feed-photo-fallback">⌖</div>';
      const comments=Array.isArray(place.feedComments)?place.feedComments:[];
      const profileImage=state.profile.avatar?`<img src="${escapeHtml(state.profile.avatar)}" alt="">`:escapeHtml(profileName.trim().charAt(0).toUpperCase());
      card.innerHTML=`<header class="feed-card-header"><div class="profile-avatar small">${profileImage}</div><div><strong>${escapeHtml(profileName)}</strong><span>Saved ${timeLabel(place.createdAt)} · visible only on this device</span></div><button class="quiet-link" data-feed-details="${escapeHtml(place.id)}">${msg('text103')}</button></header><button class="feed-photo" data-feed-details="${escapeHtml(place.id)}" aria-label="View ${escapeHtml(place.name)}">${image}</button><div class="feed-card-body"><h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(place.address||`${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`)}</p>${place.note?`<div class="feed-note">${escapeHtml(place.note)}</div>`:''}<div class="feed-actions"><button class="feed-action${place.feedLiked?' liked':''}" data-feed-like="${escapeHtml(place.id)}" aria-pressed="${Boolean(place.feedLiked)}">${place.feedLiked?'♥':'♡'} <span>${place.feedLiked?'Saved as a favorite':'Like this memory'}</span></button><button class="feed-action" data-share-place="${escapeHtml(place.id)}">↗ <span>${msg('text104')}</span></button><button class="feed-action" data-feed-comment-focus="${escapeHtml(place.id)}">▤ <span>${comments.length} notes</span></button></div><div class="feed-comments">${comments.map(comment=>`<div class="feed-comment"><strong>${escapeHtml(comment.name||'You')}</strong> ${escapeHtml(comment.text)}</div>`).join('')}<form class="feed-comment-form" data-comment-form="${escapeHtml(place.id)}"><input name="comment" maxlength="240" aria-label="Add a private note to this memory" placeholder="Add a private note…"><button class="text-link" type="submit">Add</button></form></div></div>`;
      feed.append(card);
    });
    if(state.places.length>memoryLimit)feed.append(action(msg('more'),()=>{library.memoryLimit=memoryLimit+8;renderFeed();}));
  }
  function resizeProfileAvatar(file) {
    return new Promise((resolve,reject)=>{
      if(!['image/jpeg','image/webp','image/png'].includes(file.type)){reject(new Error('Choose an image file for your profile photo.'));return;}
      if(file.size>10*1024*1024){reject(new Error('Profile photos must be smaller than 10 MB.'));return;}
      const objectUrl=URL.createObjectURL(file),image=new Image();
      const release=()=>URL.revokeObjectURL(objectUrl);
      image.onerror=()=>{release();reject(new Error('This image could not be opened.'));};
      image.onload=()=>{
        try{
          const scale=Math.min(1,256/Math.max(image.naturalWidth,image.naturalHeight));
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
          canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
          const context=canvas.getContext('2d');
          if(!context)throw new Error('Your browser could not process this profile photo.');
          context.drawImage(image,0,0,canvas.width,canvas.height);
          const avatar=canvas.toDataURL('image/jpeg',0.78);
          if(avatar.length>MAX_PROFILE_AVATAR_LENGTH)throw new Error('Choose a smaller profile photo.');
          release();
          resolve(avatar);
        }catch(error){release();reject(error);}
      };
      image.src=objectUrl;
    });
  }
  function profileEditor() {
    const isDutch=state.language==='nl';
    const removeAvatarLabel=isDutch?'Profielfoto verwijderen':'Remove profile photo';
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${isDutch?'Jouw profiel':'Your profile, just for you.'}</h2><p class="form-intro">${isDutch?'Je naam kan zichtbaar zijn voor vrienden. Je bio, foto en kleur worden op dit apparaat bewaard.':'Your display name may be shared with friends. Your bio, photo and colour stay on this device.'}</p><form id="profile-form"><div class="form-field"><label for="profile-name">${isDutch?'WEERGAVENAAM':'DISPLAY NAME'}</label><input id="profile-name" maxlength="60" required value="${escapeHtml(state.socialProfile?.display_name||state.profile.name)}"></div><div class="form-field"><label for="profile-bio">${isDutch?'OVER JOU':'A LITTLE ABOUT YOU'}</label><textarea id="profile-bio" maxlength="180">${escapeHtml(state.profile.bio)}</textarea></div><div class="profile-editor-grid"><div class="form-field"><label for="profile-photo">${isDutch?'PROFIELFOTO':'PROFILE PHOTO'}</label><input id="profile-photo" class="profile-photo-input" type="file" accept="image/*" capture="user"><small>${isDutch?'Wordt verkleind en alleen lokaal bewaard.':'Resized and stored only on this device.'}</small><button type="button" class="button button-secondary profile-photo-remove${state.profile.avatar?'':' hidden'}" id="remove-profile-photo">${removeAvatarLabel}</button></div><div class="form-field"><label for="profile-accent">${isDutch?'PROFIELKLEUR':'PROFILE COLOUR'}</label><select id="profile-accent"><option value="#19385f">Navy</option><option value="#0062cc">Blue</option><option value="#0f766e">Teal</option><option value="#7355a6">Violet</option><option value="#bc5b4b">Coral</option></select></div></div><div class="form-actions"><button type="button" class="button button-secondary" data-close="generic-modal">${isDutch?'Annuleren':'Cancel'}</button><button type="submit" class="button button-primary">${isDutch?'Profiel opslaan':'Save profile'}</button></div></form>`;
    const photoInput=$('#profile-photo'),removeButton=$('#remove-profile-photo');
    $('#profile-accent').value=state.profile.accent||DEFAULT_PROFILE_ACCENT;
    let removeAvatar=false;
    removeButton.addEventListener('click',()=>{
      removeAvatar=true;photoInput.value='';removeButton.classList.add('hidden');
    });
    photoInput.addEventListener('change',()=>{
      if(photoInput.files?.[0]){removeAvatar=false;removeButton.classList.remove('hidden');}
    });
    $('#generic-modal').classList.remove('hidden');
    $('#profile-form').addEventListener('submit',async event=>{
      event.preventDefault();
      const name=$('#profile-name').value.trim();
      if(!name){toast(isDutch?'Vul een weergavenaam in.':'Enter a display name.',true);return;}
      const file=photoInput.files?.[0];
      let avatar=removeAvatar?'':state.profile.avatar;
      if(file){
        try{avatar=await resizeProfileAvatar(file);}
        catch(error){toast(error.message,true);return;}
      }
      const accent=$('#profile-accent').value;
      if(!PROFILE_ACCENTS.has(accent)){toast('Choose one of the available profile colours.',true);return;}
      const next={name,bio:$('#profile-bio').value.trim(),avatar,accent};
      try{localStorage.setItem(scopedKey('spotsave-profile'),JSON.stringify(next));}
      catch(error){toast(`Could not save your local profile: ${error.message}`,true);return;}
      state.profile=next;
      let accountError=null;
      if(state.supabase&&state.socialUser){
        try{
          let profileResult=await state.supabase.from('profiles').update({display_name:next.name,updated_at:new Date().toISOString()}).eq('id',state.socialUser.id).select('id,username,display_name,account_visibility,app_theme').single();
          if(profileResult.error&&/account_visibility|app_theme|column/i.test(profileResult.error.message||'')){
            profileResult=await state.supabase.from('profiles').update({display_name:next.name,updated_at:new Date().toISOString()}).eq('id',state.socialUser.id).select('id,username,display_name').single();
          }
          if(profileResult.error)throw profileResult.error;
          const data=profileResult.data;
          state.socialProfile=data;
          state.accountVisibility=data.account_visibility==='public'?'public':'private';
          state.appStyle=data.app_theme||state.appStyle;
          applyAppStyle(state.appStyle);

        }catch(error){
          accountError=error;
          state.socialProfile={...state.socialProfile,display_name:next.name};
        }
      }
      const displayName=$('#social-display-name');
      if(displayName)displayName.value=next.name;
      renderProfile();renderFeed();$('#generic-modal').classList.add('hidden');
      if(accountError)toast(`Saved on this device, but the account name could not be updated: ${accountError.message}`,true);
      else toast(state.socialUser?'Your profile was updated.':'Your profile was saved on this device.');
    });
  }
  function renderFriends() {
    const list=$('#friends-list');
    if(!list)return;
    list.replaceChildren();
    const empty=$('#friends-empty');
    empty.classList.toggle('hidden',state.friends.length>0);
    state.friends.forEach(friend=>{
      const card=document.createElement('article');
      card.className='friend-card';
      card.innerHTML=`<div class="friend-avatar">${escapeHtml(friend.name.trim().charAt(0).toUpperCase()||'•')}</div><div class="friend-card-info"><strong>${escapeHtml(friend.name)}</strong><small>${t('friends.localContact')}</small></div><div class="friend-card-actions"><button class="button button-secondary" data-friend-invite="${escapeHtml(friend.id)}">${t('friends.invite')}</button><button class="button button-secondary" data-friend-place="${escapeHtml(friend.id)}">${t('friends.sharePlace')}</button><button class="friend-remove" data-friend-remove="${escapeHtml(friend.id)}" aria-label="${t('friends.remove')} ${escapeHtml(friend.name)}">×</button></div>`;
      list.append(card);
    });
  }
  function setSocialStatus(message,error=false) {
    if(message===t('trip.privacy'))message='';
    state.socialStatusMessage=message;
    const status=$('#social-status');
    if(status){status.textContent=message;status.classList.toggle('social-status-error',error);}
  }
  function setAuthStatus(message,error=false) {
    state.authStatusMessage=message;
    const status=$('#auth-status');
    if(status){status.textContent=message;status.classList.toggle('is-error',error);}
  }
  function setProfileAccountStatus(message,error=false) {
    const status=$('#profile-account-status');
    if(status){status.textContent=message;status.classList.toggle('is-error',error);}
  }
  const seenScreens=new Set();
  function seen(key){
    try{return seenScreens.has(key)||localStorage.getItem(key)==='1';}
    catch{return seenScreens.has(key);}
  }
  function remember(key){
    seenScreens.add(key);
    try{localStorage.setItem(key,'1');}catch{}
  }
  let tourKey='', step=0;
  let replayTour=false;
  const tourPages=['home','map','discover','friends'];
  function showTour(){
    const nl=state.language==='nl';
    const slides=nl?[
      ['Bewaar waar je nu bent','Tik op Home op ‘Locatie opslaan’. Geef toegang tot je locatie en camera. Controleer de foto en bevestig dat je de plek wilt bewaren.','Probeer het met een voorbeeld',msg('text38'),'Je vindt je plek terug onder Profiel → Bewaarde plekken.'],
      ['Kies zelf een plek','Open Kaart en tik op een plek. De oranje pin laat je keuze zien. Tik daarna op ‘Locatie opslaan’. Zo kun je ook zonder live locatie een plek bewaren.','Tik op de oranje pin','Stadspark','De blauwe pin markeert je bewaarde plek.'],
      ['Vind iets leuks in de buurt','Kies in Ontdekken een categorie, zoals Eten & drinken. Geen idee waar je heen wilt? Zoek een plaats en draai aan het rad voor een suggestie.','Probeer het voorbeeldrad','Draai het rad','Een idee voor vanmiddag: koffie aan het water.'],
      ['Maak samen een kaart','Zoek onder Vrienden iemand op gebruikersnaam. Zodra jullie vrienden zijn, maak je een gedeelde kaart en nodig je diegene uit. Jullie kunnen allebei plekken en ideeën toevoegen.','Voorbeeld van een gedeelde kaart','Voeg Stadspark toe','Stadspark staat nu op jullie voorbeeldkaart.']
    ]:[
      [msg('text35'),'On Home, tap Save location. Allow location and camera access, review your photo and confirm to save the place.','Try a sample save',msg('text38'),'Find it again under Profile → Saved places.'],
      ['Pick a spot on the map','Open Map and tap a spot. The orange pin marks your selection. Tap Save location to keep it, even with live location off.','Tap the orange pin','City Park','A blue pin marks your saved place.'],
      ['Find something nearby','In Discover, pick a category like Food & drink. Feeling indecisive? Search for a town and spin the wheel for a suggestion.','Try the sample wheel','Spin the wheel','An idea for this afternoon: coffee by the water.'],
      ['Make a map together','Look up a username in Friends. Once you’re friends, create a shared map and invite them. You can both add places and ideas.','Try a shared map','Add City Park','City Park is now on your sample map.']
    ];
    const [title,copy,hint,action,result]=slides[step];
    const panel=$('#first-tour');
    panel.dataset.step=step;
    panel.classList.remove('tried');
    $('#tour-heading').textContent=title;
    $('#tour-copy').textContent=copy;
    $('#tour-count').textContent=(step+1)+' / '+slides.length+'   ·   '+t('nav.'+tourPages[step]);
    $('#tour-progress').style.setProperty('--progress',((step+1)/slides.length*100)+'%');
    const sample=$('#tour-example');
    sample.disabled=false;
    sample.textContent=action;
    $('#tour-hint').textContent=hint;
    sample.onclick=()=>{
      panel.classList.add('tried');
      sample.textContent=step===2?'☕ Café':(nl?'✓ Bewaard':'✓ Saved');
      sample.disabled=true;
      $('#tour-hint').textContent=result;
      $('#tour-next').focus({preventScroll:true});
    };
    $('#tour-back').disabled=step===0;
    $('#tour-back').textContent=nl?'Terug':'Back';
    $('#tour-next').textContent=step===slides.length-1?(replayTour?(nl?'Terug naar instellingen':'Back to settings'):(nl?'Open SpotSave':'Open SpotSave')):(nl?'Volgende':'Next');
    reveal($('#tour-content'));
  }
  function reveal(el){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate?.([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
  function bindWelcome(){
    const nl=state.language==='nl';
    $('#name-label').textContent=nl?msg('text18'):'Name';
    $('#confirm-label').textContent=nl?'Bevestig wachtwoord':msg('text19');
    for(const input of $$('#auth-gate input[type=password]')){
      const wrap=document.createElement('div');
      wrap.className='secret-field';
      input.replaceWith(wrap);
      const eye=document.createElement('button');
      eye.type='button';
      eye.setAttribute('aria-label',nl?'Wachtwoord tonen':'Show password');
      eye.setAttribute('aria-pressed','false');
      eye.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
      eye.onclick=()=>{
        input.type=input.type==='password'?'text':'password';
        eye.setAttribute('aria-pressed',String(input.type==='text'));
      };
      wrap.append(input,eye);
    }
    $('#repeat-tour').onclick=()=>{
      replayTour=true;
      step=0;
      renderAuthGate();
      showTour();
      $('#tour-next').focus();
    };
    $('#tour-back').onclick=()=>{if(step){step--;showTour();}};
    $('#tour-next').onclick=()=>{
      if(step<tourPages.length-1){step++;showTour();return;}
      remember(tourKey);
      replayTour=false;
      renderAuthGate();
      state.map?.invalidateSize();
    };
  }
  function renderAuthMode() {
    const signup=state.authMode==='signup';
    $('#auth-switch-action').dataset.authMode=signup?'login':'signup';
    $$('.registration-only').forEach(el=>{
      el.classList.toggle('hidden',!signup);
      $('input',el).disabled=!signup;
    });
    const modeTitle=signup?'auth.signupTitle':'auth.loginTitle';
    const modeIntro=signup?'auth.signupIntro':'auth.loginIntro';
    $('#auth-form-title').textContent=t(modeTitle);
    $('#auth-form-intro').textContent=t(modeIntro);
    $('#auth-submit').textContent=t(signup?'auth.signupSubmit':'auth.loginSubmit');
    $('#auth-password').autocomplete=signup?'new-password':'current-password';
    $('#auth-password-hint').classList.toggle('hidden',!signup);
    $('#auth-forgot-link').classList.toggle('hidden',signup);
    $('#auth-switch-label').textContent=t(signup?'auth.haveAccount':'auth.newHere');
    $('#auth-switch-action').textContent=t(signup?'auth.signIn':'auth.createAccount');
    $$('[data-auth-mode]').forEach(button=>{
      const active=button.dataset.authMode===state.authMode;
      button.classList.toggle('active',button.classList.contains('auth-mode-tab')&&active);
      if(button.hasAttribute('aria-selected'))button.setAttribute('aria-selected',String(active));
    });
    $('#auth-credentials-panel').classList.toggle('hidden',state.authResetOpen);
    $('#auth-reset-panel').classList.toggle('hidden',!state.authResetOpen);
    $$('.auth-mode-tabs').forEach(tabs=>tabs.classList.toggle('hidden',state.authResetOpen));
    $('#auth-switch-prompt').classList.toggle('hidden',state.authResetOpen);
  }
  function authRedirectUrl() {
    // Email and OAuth callbacks need a web URL when opened from disk.
    if(location.protocol==='file:')return 'http://127.0.0.1:5500/index.html';
    const redirect=new URL(window.location.href);
    redirect.search='';
    redirect.hash='';
    return redirect.toString();
  }
  async function authProviderEnabled(provider) {
  if (!supabaseProjectUrl || !supabasePublicKey) return null;

  try {
    const response = await fetch(`${supabaseProjectUrl}/auth/v1/settings`, {
      headers: {
        apikey: supabasePublicKey,
        Authorization: `Bearer ${supabasePublicKey}`
      }
    });

    if (!response.ok) return null;

    const settings = await response.json();

    if (provider === 'email') {
      return settings.external?.email === true;
    }

    return settings.external?.[provider] === true;
  } catch (error) {
    console.info(`Auth provider "${provider}" status could not be checked:`, error.message);
    return null;
  }
}
  function hasCompleteAccountProfile(profile) {
    return Boolean(profile&&profile.display_name?.trim()&&/^[a-z0-9_]{3,24}$/.test(profile.username||'')&&!/^user_[0-9a-f]{18}$/i.test(profile.username||''));
  }
  function renderAuthGate() {
    const configured=Boolean(state.supabase);
    const signedIn=Boolean(state.socialUser);
    const complete=hasCompleteAccountProfile(state.socialProfile);
    const recovery=state.authRecoveryMode;

    const loading=signedIn&&state.authAccountLoading&&!complete&&!recovery;
    const ready=configured&&signedIn&&verifiedId===state.socialUser.id&&complete&&!recovery;
    const key=ready?'spotsave-tour-v2:'+state.socialUser.id:'';
    if(!ready)replayTour=false;
    const touring=ready&&(replayTour||!seen(key));
    $('#auth-info-links').classList.toggle('hidden',touring);
    $('#first-tour').classList.toggle('hidden',!touring);
    if(key!==tourKey){
      tourKey=key;step=0;
      if(touring)showTour();
    }
    $('#auth-gate').classList.toggle('hidden',ready&&!touring);
    document.body.classList.toggle('auth-locked',!ready||touring);
    $('#auth-login-panel').classList.toggle('hidden',!configured||signedIn||recovery);
    $('#auth-profile-panel').classList.toggle('hidden',!configured||!signedIn||complete||loading||recovery);
    $('#auth-recovery-panel').classList.toggle('hidden',!configured||!recovery);
    $('#auth-config-panel').classList.toggle('hidden',configured);
    $('#auth-loading-panel').classList.toggle('hidden',!configured||!signedIn||!loading);
    if(signedIn&&!complete&&!loading){
      const email=state.socialUser.email||'';
      $('#auth-display-name').value=state.socialUser.user_metadata?.display_name||state.socialProfile?.display_name||email.split('@')[0]||'';
      const username=state.socialProfile?.username||'';
      if(!username||/^user_[0-9a-f]{18}$/i.test(username))$('#auth-username').value=`spotsaver_${state.socialUser.id.replaceAll('-','').slice(0,10)}`;
      else $('#auth-username').value=username;
    }
    $('#auth-status').textContent=state.authStatusMessage;
    $('#auth-status').classList.toggle('is-error',Boolean(state.authStatusMessage&&/could not|failed|error|unable/i.test(state.authStatusMessage)));
    if(ready&&!touring){
      if(!state.mapInitialized){initMap();renderMapMarkers();}
    }
  }
  function openSocialAccess() {
    if(state.socialUser){switchPage('friends');return;}
    state.authStatusMessage='';
    renderAuthMode();renderAuthGate();
  }
  function renderSocial() {
    renderFriendIdentity();
    const account=$('#social-account');
    const status=$('#social-status');
    const connect=$('#connect-social-account');
    if(connect)connect.classList.toggle('hidden',Boolean(state.socialUser));
    if(!state.supabase) {
      account.classList.add('hidden');
      if(status)status.textContent=t('friends.sharedConnect');
      renderSharedMaps();
      renderAuthGate();
      renderDiscover();renderSmartPlan();
      return;
    }
    account.classList.toggle('hidden',!state.socialUser);
    if(!state.socialUser) {
      if(status)status.textContent=state.socialStatusMessage||t('friends.mapNeedsAccount');
      renderSocialFeed();
      renderSharedMaps();
      renderAuthGate();
      renderDiscover();renderSmartPlan();
      return;
    }
    if(status)status.textContent=state.socialStatusMessage===t('trip.privacy')?'':state.socialStatusMessage;
    $('#social-account-label').textContent=`Signed in as ${state.socialUser.email||state.socialProfile?.username||'SpotSave member'}`;
    renderSocialGraph();renderSocialFeed();renderSocialChat();renderSharedMaps();renderProfile();renderFeed();renderAuthGate();
    renderDiscover();renderSmartPlan();
  }
  function authProtectionMessage(error){
    const nl=state.language==='nl';
    if(error.code==='captcha_failed'||/captcha/i.test(error.message||''))
      return nl?'De botcontrole is mislukt. Controleer je verbinding en probeer opnieuw.':'Bot check failed. Check your connection and try again.';
    if(error.status===429||error.code==='over_request_rate_limit')
      return nl?'Te veel verzoeken. Wacht enkele minuten en probeer opnieuw.':'Too many requests. Wait a few minutes and try again.';
    return error.message;
  }
  let challengeScript;
  async function requestCaptcha(){
    const sitekey=supabaseConfig.turnstileSiteKey?.trim();
    if(!sitekey)return undefined;
    if(!challengeScript)challengeScript=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      const failed=()=>{
        clearTimeout(timeout);
        script.remove();
        challengeScript=null;
        reject(new Error('Cannot load CAPTCHA.'));
      };
      const timeout=setTimeout(failed,15000);
      script.onload=()=>{
        if(!window.turnstile?.render)return failed();
        clearTimeout(timeout);
        resolve();
      };
      script.onerror=failed;
      document.head.append(script);
    });
    await challengeScript;
    const container=document.createElement('div');
    $('#auth-status').before(container);
    container.scrollIntoView({block:'nearest'});
    let widget,timer;
    try{
      return await new Promise((resolve,reject)=>{
        const fail=()=>reject(new Error('CAPTCHA failed. Please try again.'));
        timer=setTimeout(fail,120000);
        widget=window.turnstile.render(container,{sitekey,size:'flexible',callback:resolve,'error-callback':fail,'expired-callback':fail});
      });
    }finally{
      clearTimeout(timer);
      if(widget!=null)window.turnstile.remove(widget);
      container.remove();
    }
  }
  async function initSocial() {
    const projectUrl=validSupabaseProjectUrl?supabaseProjectUrl.replace(/\/$/,''):'';
    if(!window.supabase?.createClient||!projectUrl||!supabasePublicKey) {
      renderSocial();
      return;
    }
    state.supabase=window.supabase.createClient(projectUrl,supabasePublicKey,{
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
    });
    void authProviderEnabled('google').then(enabled=>{
      $('#auth-google').classList.toggle('hidden',enabled===false);
      $('.auth-divider').classList.toggle('hidden',enabled===false);
    });
    const {data:{subscription}}=state.supabase.auth.onAuthStateChange((event,session)=>{
      const nextUser=session?.user||null;
      const userChanged=nextUser?.id!==state.socialUser?.id;
      if(userChanged&&state.socialUser){
        document.body.classList.add('auth-locked');
        state.db?.close();deviceKey=null;verifiedId='';
        stopCamera();
        location.replace(authRedirectUrl());
        return;
      }
      state.socialUser=nextUser;
      if(event==='PASSWORD_RECOVERY')state.authRecoveryMode=true;
      if(userChanged) {
        $('#auth-email-form').reset();
        $$('.secret-field button[aria-pressed="true"]').forEach(eye=>eye.click());
        state.authMode='login';
        state.authStatusMessage='';
        state.authAccountLoading=Boolean(nextUser);
        state.socialProfile=null;state.socialLoadingUserId='';state.socialSearchResult=null;$('#social-search-result').replaceChildren();
        closeChat();conversations.version++;conversations.cards.clear();conversations.latest.clear();
        state.socialFriends=[];state.socialRequests=[];state.socialOutgoing=[];state.socialPosts=[];state.socialChatFriend=null;
        state.sharedMaps=[];state.activeSharedMap=null;closeSharedMapChannel();closeSharedMapsChannel();
        if(!nextUser&&state.selected?.source==='shared'){
          state.selected=null;
          if(state.selectedMarker){state.selectedMarker.remove();state.selectedMarker=null;}
          updateSelection();
        }
        if(state.socialUser)window.setTimeout(()=>loadSocialAccount(),0);
        else {
          state.authRecoveryMode=false;state.authResetOpen=false;
          state.discoverController?.abort();state.eventRequestId++;
          if(state.locationWatchId!==null)stopLiveLocation();
          setSocialStatus('Online friend sharing isn’t available yet. Your places stay on this device.');setAuthStatus('');
        }
      }
      renderSocial();renderAuthMode();renderAuthGate();
    });
    window.addEventListener('beforeunload',()=>subscription.unsubscribe(),{once:true});
    try {
      const {data,error}=await state.supabase.auth.getSession();
      if(error)throw error;
      state.socialUser=data.session?.user||null;
      state.authAccountLoading=Boolean(state.socialUser);
      if(state.socialUser)await loadSocialAccount();
      else renderSocial();
    } catch(error) {
      console.error('Could not restore the SpotSave account session:',error);
      state.authAccountLoading=false;
      setSocialStatus(`Online sharing could not connect: ${error.message}`,true);
      setAuthStatus(`Online sharing could not connect: ${error.message}`,true);renderSocial();
    }
  }
  async function loadSocialAccount() {
    if(!state.supabase||!state.socialUser)return;
    const userId=state.socialUser.id;
    if(state.socialLoadingUserId===userId)return;
    state.socialLoadingUserId=userId;state.authAccountLoading=true;renderAuthGate();
    try {
      const validation=await state.supabase.auth.getUser();
      if(state.socialUser?.id!==userId)return;
      if(validation.error||validation.data.user?.id!==userId||validation.data.user.is_anonymous){
        await state.supabase.auth.signOut({scope:'local'});
        throw new Error('Sign in again to continue.');
      }
      verifiedId=userId;
      $('#nearby-opt').checked=readPreference(scopedKey('nearby-opt'),'false')==='true';
      void preloadNearbyPlaces();
      state.profile=readProfile();
      state.friends=readFriends();
      if(!state.db){
        try{
          state.db=await dbReady();
          state.db.onversionchange=()=>{state.db.close();location.reload();};
          deviceKey=await loadDeviceKey();
          await loadData();
          renderFriends();
        }catch(error){
          state.db?.close();state.db=null;
          toast(state.language==='nl'?'Lokale opslag niet beschikbaar.':'Local storage unavailable.',true);
        }
      }
      if(state.socialUser?.id!==userId)return;

      let profileResult=await state.supabase.from('profiles')
        .select('id,username,display_name,account_visibility,app_theme').eq('id',userId).maybeSingle();
      if(profileResult.error&&/account_visibility|app_theme|column/i.test(profileResult.error.message||'')){
        profileResult=await state.supabase.from('profiles')
          .select('id,username,display_name').eq('id',userId).maybeSingle();
      }
      if(profileResult.error)throw profileResult.error;
      const profile=profileResult.data;
      if(state.socialUser?.id!==userId)return;
      state.socialProfile=profile;
      state.accountVisibility=profile?.account_visibility==='public'?'public':'private';
      state.appStyle=profile?.app_theme||state.profile.appStyle||'navy';
      state.profile={...state.profile,appStyle:state.appStyle};
      applyAppStyle(state.appStyle);

      $('#social-display-name').value=profile?.display_name||state.profile.name||'';
      $('#social-username').value=profile?.username||'';
      renderAuthGate();renderHome();startInbox();
      await Promise.all([loadSocialGraph(),loadSocialFeed(),loadSharedMaps()]);
      if(state.socialUser?.id!==userId)return;
      subscribeToSharedMapInvites();
      setSocialStatus(t('trip.privacy'));
      setProfileAccountStatus('');
      renderSocial();
    } catch(error) {
      console.error('Could not load SpotSave social data:',error);
      setSocialStatus(`Account connected, but social data could not be loaded: ${error.message}`,true);
      setAuthStatus(`Could not load your account profile: ${error.message}`,true);
      setProfileAccountStatus(`Could not load your account profile: ${error.message}`,true);
      renderSocial();
    } finally {
      if(state.socialLoadingUserId===userId){state.socialLoadingUserId='';state.authAccountLoading=false;renderAuthGate();}
    }
  }
  async function saveSocialProfile(event) {
    event.preventDefault();
    if(!state.supabase||!verifiedId||verifiedId!==state.socialUser?.id)return;
    const form=event.currentTarget;
    const username=form.elements.namedItem('username').value.trim().toLowerCase();
    const displayName=form.elements.namedItem('displayName').value.trim();
    if(!/^[a-z0-9_]{3,24}$/.test(username)){setSocialStatus('Username must use 3–24 lowercase letters, numbers or underscores.',true);setAuthStatus('Username must use 3–24 lowercase letters, numbers or underscores.',true);setProfileAccountStatus('Username must use 3–24 lowercase letters, numbers or underscores.',true);return;}
    if(!displayName){setSocialStatus('Add a display name for your profile.',true);setAuthStatus('Add a display name for your profile.',true);setProfileAccountStatus('Add a display name for your profile.',true);return;}
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    try {
      let profileResult=await state.supabase.from('profiles')
        .upsert({id:state.socialUser.id,username,display_name:displayName,account_visibility:state.accountVisibility,app_theme:state.appStyle,updated_at:new Date().toISOString()},{onConflict:'id'})
        .select('id,username,display_name,account_visibility,app_theme').single();
      if(profileResult.error&&/account_visibility|app_theme|column/i.test(profileResult.error.message||'')){
        profileResult=await state.supabase.from('profiles')
          .upsert({id:state.socialUser.id,username,display_name:displayName,updated_at:new Date().toISOString()},{onConflict:'id'})
          .select('id,username,display_name').single();
      }
      if(profileResult.error)throw profileResult.error;
      const data=profileResult.data;
      state.socialProfile=data;
      state.accountVisibility=data.account_visibility==='public'?'public':'private';
      state.appStyle=data.app_theme||state.appStyle;
      applyAppStyle(state.appStyle);

      $('#social-display-name').value=data.display_name;
      $('#social-username').value=data.username;
      setSocialStatus('Your SpotSave profile was saved.');
      setAuthStatus('Your SpotSave profile was saved.');
      setProfileAccountStatus('Your SpotSave profile was saved.');
      renderSocial();
    } catch(error) {
      setSocialStatus(`Could not save your profile: ${error.message}`,true);
      setAuthStatus(`Could not save your profile: ${error.message}`,true);
      setProfileAccountStatus(`Could not save your profile: ${error.message}`,true);
    } finally {button.disabled=false;}
  }
  async function loadSocialGraph() {
    if(!state.supabase||!state.socialUser)return;
    const userId=state.socialUser.id;
    const {data:edges,error}=await state.supabase.from('friendships')
      .select('id,requester_id,addressee_id,status,created_at')
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`).order('created_at',{ascending:false});
    if(error)throw error;
    if(state.socialUser?.id!==userId)return;
    const profileIds=[...new Set((edges||[]).flatMap(edge=>[edge.requester_id,edge.addressee_id]).filter(id=>id!==userId))];
    let profileById=new Map();
    if(profileIds.length) {
      const {data:profiles,error:profileError}=await state.supabase.from('profiles')
        .select('id,username,display_name').in('id',profileIds);
      if(profileError)throw profileError;
      if(state.socialUser?.id!==userId)return;
      profileById=new Map((profiles||[]).map(profile=>[profile.id,profile]));
    }
    const partner=edge=>{
      const id=edge.requester_id===userId?edge.addressee_id:edge.requester_id;
      return profileById.get(id)||(edge.status==='pending'?{id,username:'',display_name:state.language==='nl'?'Privéaccount':'Private account'}:null);
    };
    state.socialFriends=(edges||[]).filter(edge=>edge.status==='accepted').map(edge=>({...edge,profile:partner(edge)})).filter(edge=>edge.profile);
    state.socialRequests=(edges||[]).filter(edge=>edge.status==='pending'&&edge.addressee_id===userId).map(edge=>({...edge,profile:partner(edge)})).filter(edge=>edge.profile);
    state.socialOutgoing=(edges||[]).filter(edge=>edge.status==='pending'&&edge.requester_id===userId).map(edge=>({...edge,profile:partner(edge)})).filter(edge=>edge.profile);
    renderSocialGraph();renderSocialSearchResult();renderExpansion();
  }
  function renderSocialGraph() {
    renderChats();
    const requests=$('#social-requests'),friends=$('#social-friends');
    if(!requests||!friends)return;
    requests.replaceChildren();friends.replaceChildren();

    state.socialRequests.forEach(edge=>{
      const card=document.createElement('article');card.className='social-person';
      card.innerHTML=`<div class="friend-avatar">${escapeHtml(edge.profile.display_name.trim().charAt(0).toUpperCase()||'•')}</div><div class="social-person-info"><strong>${escapeHtml(edge.profile.display_name||edge.profile.username)}</strong><small>${edge.profile.username?'@'+escapeHtml(edge.profile.username):''} ${t("trip.incoming")}</small></div><div class="social-person-actions"><button class="button button-primary" data-social-accept="${escapeHtml(edge.id)}">${t("trip.accept")}</button><button class="button button-secondary" data-social-decline="${escapeHtml(edge.id)}">${t("trip.decline")}</button></div>`;
      safetyActions($('.social-person-actions',card),edge.profile.id,'profile',edge.profile.id,edge.profile.display_name);
      requests.append(card);
    });
    const allFriends=[
      ...state.socialFriends.map(edge=>({...edge,pending:false})),
      ...state.socialOutgoing.map(edge=>({...edge,pending:true}))
    ];
    if(!allFriends.length)friends.innerHTML='<div class="social-empty">'+t("trip.empty")+'</div>';
    allFriends.forEach(edge=>{
      const card=document.createElement('article');card.className='social-person';
      card.innerHTML=`<div class="friend-avatar">${escapeHtml(edge.profile.display_name.trim().charAt(0).toUpperCase()||'•')}</div><div class="social-person-info"><strong>${escapeHtml(edge.profile.display_name||edge.profile.username)}</strong><small>${edge.profile.username?'@'+escapeHtml(edge.profile.username):''}${edge.pending?' · '+t('trip.sent'):''}</small></div><div class="social-person-actions">${edge.pending?`<button class="button button-secondary" data-social-remove="${escapeHtml(edge.id)}">${t("trip.cancel")}</button>`:`<button class="button button-secondary" data-social-message="${escapeHtml(edge.profile.id)}">${t("trip.message")}</button><button class="button button-secondary" data-social-remove="${escapeHtml(edge.id)}">${t("trip.remove")}</button>`}</div>`;
      safetyActions($('.social-person-actions',card),edge.profile.id,'profile',edge.profile.id,edge.profile.display_name);
      friends.append(card);
    });
    renderSocialSearchResult();
    renderSharedMaps();
  }
  function renderFriendIdentity(){
    const nl=state.language==='nl';
    const isPrivate=state.accountVisibility!=='public';
    const name=state.socialProfile?.username;
    $('#friend-handle').textContent=name?'@'+name+' · '+(isPrivate?(nl?'Privé':'Private'):(nl?'Openbaar':'Public')):'';
    $('#friend-visibility').textContent=nl?'Zichtbaarheid wijzigen':'Change visibility';
  }
  function refreshRequests(){
    if(!state.socialUser)return;
    loadSocialGraph().then(renderSocialSearchResult).catch(error=>setSocialStatus(error.message,true));
  }
  function renderSocialSearchResult(){
    const target=$('#social-search-result');
    target.replaceChildren();
    const results=state.socialSearchResult;
    if(!results)return;
    const nl=state.language==='nl';
    if(!results.length){
      target.textContent=nl?'Geen zichtbaar profiel gevonden. Controleer de gebruikersnaam of vraag je vriend om de accountzichtbaarheid op Openbaar te zetten.':'No visible profile found. Check the username or ask your friend to set their account to Public.';
    }
    for(const profile of results){
      const incoming=state.socialRequests.some(edge=>edge.requester_id===profile.id);
      const label=profile.id===state.socialUser?.id?t('trip.self')
        :state.socialFriends.some(edge=>edge.profile.id===profile.id)?t('trip.already')
        :state.socialOutgoing.some(edge=>edge.addressee_id===profile.id)?t('trip.sent')
        :incoming?(nl?'Uitnodiging ontvangen':'Invitation received'):'';
      const card=document.createElement('div');card.className='social-search-result';
      card.innerHTML='<span><strong>'+escapeHtml(profile.display_name||profile.username)+'</strong><small>@'+escapeHtml(profile.username)+'</small></span>';
      const action=document.createElement(label?'small':'button');
      if(!label){
        action.type='button';action.className='button button-primary';action.dataset.socialAdd=profile.id;
      }
      action.textContent=label||t('trip.addFriend');
      card.append(action);safetyActions(card,profile.id,'profile',profile.id,profile.display_name);target.append(card);
    }
  }
  async function searchSocialUser(event){
    event.preventDefault();
    if(!state.supabase||!state.socialUser)return;
    const userId=state.socialUser.id;
    const term=$('#social-search-username').value.trim().replace(/^@/,'').trim();
    state.socialSearchResult=null;renderSocialSearchResult();
    if(!term){$('#social-search-username').focus();return;}
    const button=$('#social-search-form button');button.disabled=true;
    try{
      const find=()=>state.supabase.from('profiles').select('id,username,display_name');
      const username=term.toLowerCase();
      const queries=[];
      if(/^[a-z0-9_]{3,24}$/.test(username))queries.push(find().eq('username',username));
      const literal=term.replace(/[\\%_]/g,c=>String.fromCharCode(92)+c);
      if(!term.includes('*')){
        queries.push(find().ilike('display_name',literal).limit(10));
        if(term.length>=3){
          queries.push(find().ilike('username',literal+'%').limit(10));
          queries.push(find().ilike('display_name',literal+'%').limit(10));
        }
      }else queries.push(find().eq('display_name',term).limit(10));
      const replies=await Promise.all(queries);
      if(state.socialUser?.id!==userId)return;
      const matches=new Map();
      for(const {data,error} of replies){
        if(error)throw error;
        for(const row of data||[])matches.set(row.id,row);
      }
      state.socialSearchResult=[...matches.values()].slice(0,10);
      setSocialStatus(t('trip.privacy'));renderSocialSearchResult();
    }catch(error){setSocialStatus(error.message,true);}
    finally{button.disabled=false;}
  }
  async function sendSocialFriendRequest(profileId) {
    if(!state.supabase||!state.socialUser||profileId===state.socialUser.id)return;
    try {
      const {error}=await state.supabase.from('friendships')
        .insert({requester_id:state.socialUser.id,addressee_id:profileId,status:'pending'});
      if(error)throw error;
      await loadSocialGraph();
      renderSocialSearchResult();setSocialStatus(t('trip.sent'));
    } catch(error) {setSocialStatus(`Could not send friend request: ${error.message}`,true);}
  }
  async function handleFriendRequest(id,accept) {
    if(!state.supabase||!state.socialUser)return;
    try {
      const result=accept
        ?await state.supabase.from('friendships').update({status:'accepted'}).eq('id',id).eq('addressee_id',state.socialUser.id).eq('status','pending')
        :await state.supabase.from('friendships').delete().eq('id',id).eq('addressee_id',state.socialUser.id).eq('status','pending');
      if(result.error)throw result.error;
      await loadSocialGraph();renderSocialSearchResult();setSocialStatus(accept?'Friend request accepted.':'Friend request declined.');
    } catch(error) {setSocialStatus(`Could not update this friend request: ${error.message}`,true);}
  }
  async function removeSocialFriend(id) {
    if(!state.supabase||!state.socialUser)return;
    if(!window.confirm(msg('text145')))return;
    try {
      const {error}=await state.supabase.from('friendships').delete().eq('id',id);
      if(error)throw error;
      if(state.socialChatFriend&&state.socialChatFriend.friendshipId===id)closeChat();
      await loadSocialGraph();renderSocial();setSocialStatus('Friend connection removed.');
    } catch(error) {setSocialStatus(`Could not remove this connection: ${error.message}`,true);}
  }
  function setSharedMapStatus(message,error=false) {
    state.sharedMapStatusMessage=message;
    state.sharedMapStatusError=error;
    const status=$('#shared-map-status');
    if(status){status.textContent=message;status.classList.toggle('social-status-error',error);}
  }

  function renderSharedMaps() {
    renderChats();
    const connected=Boolean(state.supabase&&state.socialUser);
    const picker=$('#map-switch');
    picker.replaceChildren(new Option(t('trip.own'),''));
    for(const map of state.sharedMaps)picker.add(new Option(map.name,map.id));
    picker.value=state.activeSharedMap?.id||'';
    picker.setAttribute('aria-label',t('trip.switch'));
    picker.classList.toggle('hidden',!connected||!state.sharedMaps.length);
    $('.map-label').classList.toggle('hidden',connected&&state.sharedMaps.length>0);
    $('.friends-info').classList.toggle('hidden',connected);
    const connect=$('#shared-map-connect'),content=$('#shared-map-account-content');
    const list=$('#shared-map-list'),empty=$('#shared-map-empty');
    if(connect)connect.classList.toggle('hidden',connected);
    if(content)content.classList.toggle('hidden',!connected);
    const status=$('#shared-map-status');
    if(status){
      status.textContent=state.sharedMapStatusMessage||(connected?'':t('friends.mapNeedsAccount'));
      status.classList.toggle('social-status-error',state.sharedMapStatusError);
    }
    if(!list||!empty)return;
    list.replaceChildren();
    if(!connected){
      empty.classList.add('hidden');

      renderSharedMapDetail();renderSharedMapControls();
      if(state.map)renderMapMarkers();
      return;
    }
    empty.classList.toggle('hidden',state.sharedMaps.length>0);
    state.sharedMaps.forEach(map=>{
      const card=document.createElement('article');card.className='shared-map-card';
      const meta=`${map.placeCount} ${state.language==='nl'?'plekken':'places'} · ${map.members.length} ${state.language==='nl'?'mensen':'people'}`;
      card.innerHTML=`<span class="shared-map-icon" aria-hidden="true">${map.avatarUrl?`<img src="${escapeHtml(map.avatarUrl)}" alt="">`:escapeHtml(map.icon||'📍')}</span><div class="shared-map-card-copy"><strong>${escapeHtml(map.name)}</strong><small>${escapeHtml(meta)}</small></div><button class="button button-secondary" type="button" data-shared-map-open="${escapeHtml(map.id)}">${t('friends.manageMap')}</button>`;
      const cardPhoto=$('.shared-map-icon img',card);
      if(cardPhoto)cardPhoto.addEventListener('error',()=>cardPhoto.replaceWith(document.createTextNode(map.icon||'📍')),{once:true});
      const actions=document.createElement('div');
      actions.className='trip-buttons';

      const manage=card.querySelector('[data-shared-map-open]');
      manage.textContent=t('simple.manage');
      actions.append(action(msg('groupChat'),()=>openMapChat(map.id)),manage,action(msg('hide'),()=>hideMap(map.id)));card.append(actions);
      safetyActions(card,map.owner_id,'map',map.id);
      list.append(card);
    });
    renderSharedMapDetail();renderSharedMapControls();

    if(state.map)renderMapMarkers();
  }
  function renderSharedMapDetail() {
    const panel=$('#shared-map-detail'),map=state.activeSharedMap;
    if(!panel)return;
    const connected=Boolean(state.supabase&&state.socialUser&&map);
    panel.classList.toggle('hidden',!connected);
    if(!connected)return;
    $('#shared-map-detail-title').textContent=(map.icon||'📍')+' '+map.name;
    $('#shared-map-delete').classList.toggle('hidden',Boolean(map.loading||map.owner_id!==state.socialUser.id));
    $('#shared-map-delete').textContent=msg('deleteEveryone');
    const members=$('#shared-map-members');members.replaceChildren();
    map.members.forEach(member=>{
      const profile=member.profile||{},name=profile.display_name||profile.username||'SpotSave member';
      const chip=document.createElement('span');chip.className='shared-map-member';
      const removeable=member.user_id!==map.owner_id&&(member.user_id===state.socialUser.id||map.owner_id===state.socialUser.id);
      chip.innerHTML=`<span>${escapeHtml(name)}${member.user_id===state.socialUser.id?` · ${t('friends.you')}`:''}</span>${removeable?`<button type="button" data-shared-map-remove-member="${escapeHtml(member.user_id)}" aria-label="${t('friends.removeMember')} ${escapeHtml(name)}">×</button>`:''}`;
      safetyActions(chip,member.user_id,'profile',member.user_id,name);
      members.append(chip);
    });
    const inviteSelect=$('#shared-map-invitee');
    inviteSelect.replaceChildren();
    const inviteable=state.socialFriends.filter(friend=>!map.members.some(member=>member.user_id===friend.profile.id));
    const invitePlaceholder=document.createElement('option');invitePlaceholder.value='';invitePlaceholder.textContent=inviteable.length?t('friends.chooseFriend'):t('friends.noFriendsToInvite');invitePlaceholder.disabled=true;invitePlaceholder.selected=true;
    inviteSelect.append(invitePlaceholder);
    inviteable.forEach(friend=>{
      const option=document.createElement('option');option.value=friend.profile.id;
      option.textContent=`${friend.profile.display_name||friend.profile.username} · @${friend.profile.username}`;
      inviteSelect.append(option);
    });
    inviteSelect.disabled=!inviteable.length;
    $('#shared-map-invite-form button[type="submit"]').disabled=!inviteable.length;
    const placeSelect=$('#shared-map-place-select');placeSelect.replaceChildren();
    const placePlaceholder=document.createElement('option');placePlaceholder.value='';placePlaceholder.textContent=t('friends.savedPlaceOption');placePlaceholder.disabled=true;placePlaceholder.selected=true;
    placeSelect.append(placePlaceholder);
    state.places.forEach(place=>{
      const option=document.createElement('option');option.value=place.id;option.textContent=place.name;
      placeSelect.append(option);
    });
    placeSelect.disabled=!state.places.length;
    $('#shared-map-place-form button[type="submit"]').disabled=!state.places.length;
    const placeList=$('#shared-map-places');placeList.replaceChildren();
    $('#shared-map-places-empty').classList.toggle('hidden',map.places.length>0);
    map.places.forEach(place=>{
      const card=document.createElement('article');card.className='shared-map-place-card';
      const photo=place.photoUrl
        ?`<div class="shared-map-place-photo"><img src="${escapeHtml(place.photoUrl)}" alt="${escapeHtml(place.place_name)}" loading="lazy"></div>`
        :'<div class="shared-map-place-photo is-empty" aria-hidden="true">⌖</div>';
      const author=place.author?.display_name||place.author?.username||'SpotSave member';
      const canRemove=place.added_by===state.socialUser.id||map.owner_id===state.socialUser.id;
      card.innerHTML=`${photo}<div class="shared-map-place-copy">${canRemove?`<button class="shared-map-item-remove" type="button" data-shared-map-remove-place="${escapeHtml(place.id)}" aria-label="${t('friends.removePlace')}">×</button>`:''}<strong>${escapeHtml(place.place_name)}</strong><small>${escapeHtml(place.place_address||`${Number(place.latitude).toFixed(5)}, ${Number(place.longitude).toFixed(5)}`)} · ${t('friends.mapAddedBy')} ${escapeHtml(author)}</small>${place.caption?`<p>${escapeHtml(place.caption)}</p>`:''}<div class="shared-map-place-actions"><button class="button button-secondary" type="button" data-shared-map-show-place="${escapeHtml(place.id)}">${t('friends.showOnMap')}</button><a class="button button-secondary" href="${directionsUrl(place.latitude,place.longitude)}" target="_blank" rel="noopener noreferrer">${t('discover.spinDirections')} ↗</a></div></div>`;
      const image=$('img',card);
      if(image)image.addEventListener('error',()=>image.closest('.shared-map-place-photo')?.remove(),{once:true});
      $('.shared-map-place-actions',card).append(action(msg('reply'),()=>openMapChat(map.id,place)));
      safetyActions(card,place.added_by,'place',place.id,author);
      placeList.append(card);
    });

  }
  function renderSharedMapControls() {
    const button=$('#map-add-shared-place');
    if(!button)return;
    const selected=state.selected;
    const canAdd=Boolean(state.supabase&&state.socialUser&&state.activeSharedMap&&selected&&selected.source!=='shared');
    $('#map-reset').textContent=state.activeSharedMap?(state.language==='nl'?'Toon hele kaart':'Show whole map'):t('map.reset');
    button.classList.toggle('hidden',!canAdd);
    button.disabled=!canAdd;
    $('#save-location').classList.toggle('hidden',Boolean(state.activeSharedMap));
    $('.map-legend').classList.toggle('hidden',Boolean(state.activeSharedMap));
    $('#map-target').textContent=state.activeSharedMap?.name||(state.language==='nl'?'MIJN KAART':'MY MAP');
    if(canAdd)button.title=`${t('friends.mapAddSelected')}: ${state.activeSharedMap.name}`;
  }
  async function loadSharedMaps() {
    if(!state.supabase||!state.socialUser){
      state.sharedMaps=[];renderSharedMaps();return;
    }
    const requestId=++state.sharedMapRequestId,userId=state.socialUser.id;
    const hiddenQuery=Promise.resolve(state.supabase.from('hidden_maps').select('map_id'));
    let {data:maps,error}=await state.supabase.from('shared_maps')
      .select('id,owner_id,name,icon,avatar_path,created_at,updated_at').order('updated_at',{ascending:false}).limit(50);
    if(error&&schemaError(error)&&/(icon|avatar_path)/i.test(error.message||'')){
      ({data:maps,error}=await state.supabase.from('shared_maps')
        .select('id,owner_id,name,icon,created_at,updated_at').order('updated_at',{ascending:false}).limit(50));
      if(error&&schemaError(error)&&/icon/i.test(error.message||'')){
        ({data:maps,error}=await state.supabase.from('shared_maps')
          .select('id,owner_id,name,created_at,updated_at').order('updated_at',{ascending:false}).limit(50));
      }
    }
    if(error)throw error;
    if(state.socialUser?.id!==userId||requestId!==state.sharedMapRequestId)return;
    const hidden=new Set(((await checked(hiddenQuery))||[]).map(row=>row.map_id));
    library.hidden=(maps||[]).filter(m=>hidden.has(m.id));
    $('#hidden-tools').replaceChildren(...(library.hidden.length?[action(msg('hidden'),showHidden)]:[]));
    const listed=(maps||[]).filter(m=>!hidden.has(m.id));
    const ids=listed.map(map=>map.id);
    let members=[],places=[];
    if(ids.length){
      const [memberResult,placeResult]=await Promise.all([
        state.supabase.from('shared_map_members')
          .select('map_id,user_id,created_at,profile:profiles!shared_map_members_user_id_fkey(id,username,display_name)')
          .in('map_id',ids).order('created_at',{ascending:true}),
        state.supabase.from('shared_map_places').select('map_id').in('map_id',ids)
      ]);
      if(memberResult.error)throw memberResult.error;
      if(placeResult.error)throw placeResult.error;
      members=memberResult.data||[];places=placeResult.data||[];
    }
    if(state.socialUser?.id!==userId||requestId!==state.sharedMapRequestId)return;
    const avatarUrls=new Map();
    const avatarPaths=[...new Set(listed.map(map=>map.avatar_path).filter(Boolean))];
    if(avatarPaths.length){
      try{
        const {data,error}=await state.supabase.storage.from('shared-map-photos').createSignedUrls(avatarPaths,3600);
        if(error)throw error;
        for(const item of data||[])if(item.path&&item.signedUrl)avatarUrls.set(item.path,item.signedUrl);
      }catch(error){console.info('Shared map photos are unavailable:',error.message);}
    }
    if(state.socialUser?.id!==userId||requestId!==state.sharedMapRequestId)return;
    state.sharedMaps=listed.map(map=>({
      ...map,icon:map.icon||'📍',
      avatar_path:map.avatar_path||null,avatarUrl:avatarUrls.get(map.avatar_path)||'',
      members:members.filter(member=>member.map_id===map.id),
      placeCount:places.filter(place=>place.map_id===map.id).length
    }));
    if(state.activeSharedMap&&!state.sharedMaps.some(map=>map.id===state.activeSharedMap.id)){
      state.activeSharedMap=null;state.sharedMapDetailRequestId++;closeSharedMapChannel();
      if(state.selected?.source==='shared'){
        state.selected=null;if(state.selectedMarker){state.selectedMarker.remove();state.selectedMarker=null;}updateSelection();
      }
    }
    renderSharedMaps();
    if(state.map)renderMapMarkers();
  }
  async function loadSharedMapDetails(mapId) {
    if(!state.supabase||!state.socialUser||state.activeSharedMap?.id!==mapId)return;
    const requestId=++state.sharedMapDetailRequestId,userId=state.socialUser.id;
    let mapResult=await state.supabase.from('shared_maps').select('id,owner_id,name,icon,avatar_path,created_at,updated_at').eq('id',mapId).single();
    if(mapResult.error&&schemaError(mapResult.error)&&/(icon|avatar_path)/i.test(mapResult.error.message||'')){
      mapResult=await state.supabase.from('shared_maps').select('id,owner_id,name,icon,created_at,updated_at').eq('id',mapId).single();
      if(mapResult.error&&schemaError(mapResult.error)&&/icon/i.test(mapResult.error.message||'')){
        mapResult=await state.supabase.from('shared_maps').select('id,owner_id,name,created_at,updated_at').eq('id',mapId).single();
      }
    }
    const [membersResult,placesResult]=await Promise.all([
      state.supabase.from('shared_map_members')
        .select('map_id,user_id,created_at,profile:profiles!shared_map_members_user_id_fkey(id,username,display_name)')
        .eq('map_id',mapId).order('created_at',{ascending:true}),
      state.supabase.from('shared_map_places')
        .select('id,map_id,added_by,place_name,place_address,latitude,longitude,caption,photo_path,created_at,author:profiles!shared_map_places_added_by_fkey(id,username,display_name)')
        .eq('map_id',mapId).order('created_at',{ascending:false}).limit(100),

    ]);
    for(const result of [mapResult,membersResult,placesResult])if(result.error)throw result.error;
    if(state.socialUser?.id!==userId||requestId!==state.sharedMapDetailRequestId||state.activeSharedMap?.id!==mapId)return;
    let photoErrors=0;
    const placesWithPhotos=await Promise.all((placesResult.data||[]).map(async place=>{
      if(!place.photo_path)return {...place,photoUrl:''};
      const {data,error}=await state.supabase.storage.from('shared-map-photos').createSignedUrl(place.photo_path,600);
      if(error){photoErrors++;console.warn('A shared trip photo could not be opened:',error.message);return {...place,photoUrl:''};}
      return {...place,photoUrl:data?.signedUrl||''};
    }));
    if(state.socialUser?.id!==userId||requestId!==state.sharedMapDetailRequestId||state.activeSharedMap?.id!==mapId)return;
    const map={
      ...mapResult.data,icon:mapResult.data.icon||'📍',avatar_path:mapResult.data.avatar_path||null,
      avatarUrl:state.sharedMaps.find(item=>item.id===mapId)?.avatarUrl||'',
      members:membersResult.data||[],
      places:placesWithPhotos.map(p=>({...p,lat:Number(p.latitude),lng:Number(p.longitude),name:p.place_name})),

    };
    state.activeSharedMap=map;
    state.sharedMaps=state.sharedMaps.map(item=>item.id===mapId?{...item,...map,placeCount:map.places.length}:item);
    renderSharedMaps();renderMapMarkers();
    if(photoErrors)setSharedMapStatus('Some shared photos could not be opened. Refresh the map or ask the person who added them to check the upload.',true);
  }
  function closeSharedMapChannel() {
    if(state.sharedMapChannel&&state.supabase)void state.supabase.removeChannel(state.sharedMapChannel).catch(error=>console.warn('Could not close the shared-map live channel:',error.message));
    state.sharedMapChannel=null;
  }
  function closeSharedMapsChannel() {
    if(state.sharedMapsChannel&&state.supabase)void state.supabase.removeChannel(state.sharedMapsChannel).catch(error=>console.warn('Could not close shared-map invitations channel:',error.message));
    state.sharedMapsChannel=null;
  }
  function subscribeToSharedMap(mapId) {
    closeSharedMapChannel();
    if(!state.supabase||!state.socialUser)return;
    const refresh=()=>{
      if(state.activeSharedMap?.id!==mapId)return;
      window.clearTimeout(state.sharedMapRefreshTimer);
      state.sharedMapRefreshTimer=window.setTimeout(()=>{
        if(state.activeSharedMap?.id!==mapId)return;
        void loadSharedMapDetails(mapId).catch(error=>setSharedMapStatus(`Could not refresh this shared map: ${error.message}`,true));
      },180);
    };
    state.sharedMapChannel=state.supabase.channel(`shared-map:${mapId}`)
      .on('postgres_changes',{event:'*',schema:'public',table:'shared_map_members',filter:`map_id=eq.${mapId}`},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'shared_map_places',filter:`map_id=eq.${mapId}`},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'shared_map_ideas',filter:`map_id=eq.${mapId}`},refresh)
      .subscribe(status=>{
        if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')setSharedMapStatus('Live updates are unavailable. Use Refresh to load the latest changes.',true);
      });
  }
  function subscribeToSharedMapInvites() {
    closeSharedMapsChannel();
    if(!state.supabase||!state.socialUser)return;
    const userId=state.socialUser.id;
    state.sharedMapsChannel=state.supabase.channel(`shared-map-invites:${userId}`)
      .on('postgres_changes',{event:'DELETE',schema:'public',table:'shared_map_members'},()=>{void loadSharedMaps().catch(showProblem);})
      .on('postgres_changes',{event:'DELETE',schema:'public',table:'shared_maps'},()=>{void loadSharedMaps().catch(showProblem);})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'shared_map_members',filter:`user_id=eq.${userId}`},()=>{
        void loadSharedMaps().catch(error=>setSharedMapStatus(`Could not load a shared-map invitation: ${error.message}`,true));
      }).subscribe();
  }
  function friendScreen(mode){
    const page=$('#page-friends');
    if(state.socialChatFriend)closeChat();
    if(mode==='create'&&state.activeSharedMap)closeSharedView();
    page.dataset.view=mode;
    $('#find-inline').hidden=mode!=='people';
    $('#create-inline').hidden=mode!=='create';
    $('#friend-admin').open=mode==='people';
    $('#map-admin').open=mode==='maps';
    $('#friends-back').hidden=mode==='list';
    $('#friends-heading').textContent=mode==='create'
      ?(state.language==='nl'?'Nieuwe kaart':'New map')
      :msg(mode==='list'?'friendsMain':mode==='maps'?'mapsPage':'peoplePage');
    if(mode!=='list')$('.friend-feed').hidden=true;
    $('.main-area').scrollTop=0;window.scrollTo(0,0);
  }
  function revealFriendForm(find){
    friendScreen(find?'people':'create');
    (find?$('#social-search-username'):$('#shared-map-name')).focus({preventScroll:true});
  }

  function resetMapSelection(){
    clickedMapPlace=null;
    state.selected=null;
    state.selectedMarker?.remove();
    state.selectedMarker=null;
    updateSelection();
  }
  function closeSharedView(){

    state.activeSharedMap=null;
    state.sharedMapDetailRequestId++;
    closeSharedMapChannel();
    resetMapSelection();
    setSharedMapStatus('');
    renderSharedMaps();renderMapMarkers();renderSmartPlan();
  }
  async function openSharedMap(mapId) {
    if(!state.supabase||!state.socialUser)return;
    const summary=state.sharedMaps.find(map=>map.id===mapId);
    if(!summary){setSharedMapStatus('This shared map is no longer available. Refresh and try again.',true);return;}
    closeSharedMapChannel();
    if(state.activeSharedMap?.id!==mapId){
      $('#shared-map-place-note').value='';

    }
    state.activeSharedMap={...summary,places:[],ideas:[],loading:true};
    resetMapSelection();
    state.sharedMapStatusMessage='';state.sharedMapStatusError=false;
    renderSharedMaps();
    renderSmartPlan();
    try{
      await loadSharedMapDetails(mapId);
      if(state.activeSharedMap?.id!==mapId)return false;
      subscribeToSharedMap(mapId);
      return true;
    }catch(error){
      if(state.activeSharedMap?.id===mapId){

        closeSharedView();
        setSharedMapStatus(error.message,true);
        toast(error.message,true);
      }
      return false;
    }
  }
  async function refreshSharedMaps() {
    if(!state.supabase||!state.socialUser){setSharedMapStatus(t('friends.mapNeedsAccount'),true);return;}
    setSharedMapStatus(t('friends.refreshing'));
    try{
      await loadSharedMaps();
      if(state.activeSharedMap)await loadSharedMapDetails(state.activeSharedMap.id);
      setSharedMapStatus('');
    }catch(error){setSharedMapStatus(`Could not refresh shared maps: ${error.message}`,true);}
  }
  async function createSharedMap(event) {
    event.preventDefault();
    if(!state.supabase||!state.socialUser)return;
    const input=$('#shared-map-name'),name=input.value.trim();
    if(!name)return;
    const button=$('#shared-map-create-form button[type="submit"]');button.disabled=true;
    let mapId='';
    try{
      const {data,error}=await state.supabase.from('shared_maps')
        .insert({owner_id:state.socialUser.id,name}).select('id').single();
      if(error)throw error;
      mapId=data.id;input.value='';
    }catch(error){
      setSharedMapStatus(`Could not create the shared map: ${error.message}`,true);
      button.disabled=false;return;
    }
    try{
      await loadSharedMaps();
      if(!await openSharedMap(mapId))return;
      $('#shared-map-detail').scrollIntoView({block:'start'});
      setSharedMapStatus(t('friends.mapCreated'));
    }catch(error){setSharedMapStatus(`The map was created, but could not be opened: ${error.message}`,true);}
    finally{button.disabled=false;}
  }
  async function addSharedMapMember(event) {
    event.preventDefault();
    const map=state.activeSharedMap,userId=$('#shared-map-invitee').value;
    if(!map||!userId||!state.supabase||!state.socialUser)return;
    if(!state.socialFriends.some(friend=>friend.profile.id===userId)){setSharedMapStatus(t('friends.mapNoFriends'),true);return;}
    const button=$('#shared-map-invite-form button[type="submit"]');button.disabled=true;
    try{
      const {error}=await state.supabase.from('shared_map_members').insert({map_id:map.id,user_id:userId,added_by:state.socialUser.id});
      if(error)throw error;
      await loadSharedMapDetails(map.id);await loadSharedMaps();
      setSharedMapStatus(t('friends.memberAdded'));
    }catch(error){setSharedMapStatus(`Could not add this friend to the map: ${error.message}`,true);}
    finally{button.disabled=false;}
  }
  async function removeSharedMapMember(userId) {
    const map=state.activeSharedMap;
    if(!map||!state.supabase||!state.socialUser)return;
    if(!window.confirm(msg('text146')))return;
    try{
      const {error}=await state.supabase.from('shared_map_members').delete().eq('map_id',map.id).eq('user_id',userId);
      if(error)throw error;
      await loadSharedMapDetails(map.id);await loadSharedMaps();
      setSharedMapStatus(t('friends.memberRemoved'));
    }catch(error){setSharedMapStatus(`Could not remove this person: ${error.message}`,true);}
  }
  async function prepareSharedPhoto(file){
    if(!file.type.startsWith('image/')||file.size>20971520)
      throw new Error('Choose an image up to 20 MB.');
    const decoded=await decodePhoto(file),image=decoded.image;
    try{
      const scale=Math.min(1,2048/Math.max(image.width,image.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.9));
      if(!photo)throw new Error('Could not prepare photo.');
      return photo;
    }finally{decoded.close();}
  }
  async function decodePhoto(file){
    if(typeof createImageBitmap==='function'){
      try{
        const image=await createImageBitmap(file);
        return {image,close:()=>image.close()};
      }catch{}
    }
    const url=URL.createObjectURL(file),image=new Image();
    try{
      if(typeof image.decode==='function'){
        image.src=url;
        await image.decode();
      }else await new Promise((resolve,reject)=>{
        image.onload=resolve;image.onerror=reject;image.src=url;
      });
      return {image,close:()=>URL.revokeObjectURL(url)};
    }catch(error){URL.revokeObjectURL(url);throw error;}
  }
  async function uploadSharedMapPhoto(mapId,photoId,photo) {
    if(!photo)return '';
    photo=await prepareSharedPhoto(photo);
    const mimeType='jpg';
    const photoPath=`${mapId}/${state.socialUser.id}/${photoId}.${mimeType}`;
    const {error}=await state.supabase.storage.from('shared-map-photos').upload(photoPath,photo,{contentType:photo.type,upsert:false});
    if(error)throw error;
    return photoPath;
  }
  async function addSharedMapPlace(place,map=state.activeSharedMap,confirmed=false) {
    if(!map||!state.supabase||!state.socialUser)return;
    const name=String(place.name||'').trim(),lat=Number(place.lat),lng=Number(place.lng);
    if(!name||name.length>160||!Number.isFinite(lat)||!Number.isFinite(lng)||lat < -90||lat > 90||lng < -180||lng > 180){
      setSharedMapStatus('Enter a place name and a valid map location.',true);return;
    }
    if(!confirmed&&!confirm((state.language==='nl'?'Exacte coördinaten, tekst en eventuele foto delen met huidige en toekomstige leden van ':'Share exact coordinates, text and any photo with current and future members of ')+map.name+'?'))return;
    const placeId=crypto.randomUUID?crypto.randomUUID():`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`.replace(/[xy]/g,character=>{
      const random=Math.random()*16|0;
      return (character==='x'?random:(random&3|8)).toString(16);
    });
    let photoPath='';
    try{
      photoPath=await uploadSharedMapPhoto(map.id,placeId,place.photo||null);
      const {error}=await state.supabase.from('shared_map_places').insert({
        id:placeId,map_id:map.id,added_by:state.socialUser.id,place_name:name,
        place_address:String(place.address||'').slice(0,300),latitude:lat,longitude:lng,
        caption:String(place.caption||'').trim().slice(0,1000),photo_path:photoPath||null
      });
      if(error)throw error;
    }catch(error){
      if(photoPath){
        try{
          const {error:cleanupError}=await state.supabase.storage.from('shared-map-photos').remove([photoPath]);
          if(cleanupError)console.warn('An unused shared-map photo could not be removed:',cleanupError.message);
        }catch(cleanupError){console.warn('An unused shared-map photo could not be removed:',cleanupError.message);}
      }
      if(confirmed)throw error;
      setSharedMapStatus(`Could not add this place: ${error.message}`,true);return false;
    }
    try{
      if(state.activeSharedMap?.id===map.id)await loadSharedMapDetails(map.id);
      await loadSharedMaps();
      setSharedMapStatus(t('friends.mapAdded'));
    }catch(error){setSharedMapStatus(`The place was added, but the shared map could not refresh: ${error.message}`,true);}
    return true;
  }
  async function addSavedPlaceToSharedMap(event) {
    event.preventDefault();
    const place=state.places.find(item=>item.id===$('#shared-map-place-select').value);
    if(!place){setSharedMapStatus(t('friends.mapNoSaved'),true);return;}
    const button=$('#shared-map-place-form button[type="submit"]');button.disabled=true;
    await addSharedMapPlace({
      name:place.name,address:place.address,lat:place.lat,lng:place.lng,
      caption:$('#shared-map-place-note').value.trim()||place.note||'',photo:place.photo||null
    });
    $('#shared-map-place-note').value='';
    button.disabled=false;
  }
  function openAddSelectedSharedPlace() {
    const map=state.activeSharedMap,selected=state.selected;
    if(!map||!selected||selected.source==='shared')return;
    const placeName=selected.name===msg('text178')?t('trip.tapName'):selected.name;
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${t('trip.add')}</h2><p class="form-intro">${t('trip.visible')} <strong>${escapeHtml(map.name)}</strong> · ${selected.lat.toFixed(5)}, ${selected.lng.toFixed(5)}</p><form id="map-shared-place-form"><div class="form-field"><label for="map-shared-place-name">${t('camera.placeName')}</label><input id="map-shared-place-name" maxlength="160" required value="${escapeHtml(placeName||t('trip.tapName'))}"></div><div class="form-field"><label for="map-shared-place-note">${t('camera.note')}</label><textarea id="map-shared-place-note" maxlength="1000" placeholder="${t('friends.ideaPlaceholder')}"></textarea></div><div class="form-field"><label for="map-shared-place-photo">${t('friends.addPhoto')}</label><input class="profile-photo-input" id="map-shared-place-photo" type="file" accept="image/jpeg,image/png,image/webp"><small>JPEG, PNG, WebP · max. 20 MB</small></div><p id="trip-upload-status" role="status"></p><div class="form-actions"><button type="button" class="button button-secondary" data-close="generic-modal">${t('friends.close')}</button><button class="button button-primary" type="submit">${t('friends.addPlace')}</button></div></form>`;
    $('#generic-modal').classList.remove('hidden');
    $('#map-shared-place-form').addEventListener('submit',async event=>{
      event.preventDefault();
      const place={...selected,name:$('#map-shared-place-name').value.trim(),caption:$('#map-shared-place-note').value.trim(),photo:$('#map-shared-place-photo').files?.[0]||null};
      const button=$('#map-shared-place-form button[type="submit"]');button.disabled=true;
      const status=$('#trip-upload-status');
      if(state.activeSharedMap?.id!==map.id){status.textContent=t('trip.fail');return;}
      status.textContent=t('trip.upload');
      const added=await addSharedMapPlace(place);
      button.disabled=false;
      if(!added){status.textContent=state.sharedMapStatusMessage||t('trip.fail');return;}
      if(status.isConnected)$('#generic-modal').classList.add('hidden');
      if(state.activeSharedMap?.id===map.id&&state.selected===selected)resetMapSelection();
      toast(t('trip.done')+' '+map.name);
    });
  }

  function confirmMapDeletion(targetMap=state.activeSharedMap){
    const map=targetMap;
    const owner=state.socialUser?.id;
    if(!owner||!map||map.loading||map.owner_id!==owner)return;
    const nl=state.language==='nl';
    const dialog=$('#delete-map-dialog'),confirm=$('#delete-map-confirm'),cancel=$('#delete-map-cancel');
    const status=$('#delete-map-status');
    $('#delete-map-title').textContent=nl?'‘'+map.name+'’ verwijderen?':'Delete “'+map.name+'”?';
    $('#delete-map-copy').textContent=nl
      ?'Alle leden verliezen deze kaart, inclusief gedeelde foto’s, plekken en ideeën. Je eigen bewaarde plekken blijven staan. Dit kun je niet ongedaan maken.'
      :'All members will lose this map, including its shared photos, places and ideas. Personal saved places stay intact. This cannot be undone.';
    status.textContent='';
    cancel.textContent=nl?msg('text97'):msg('text97');
    confirm.textContent=nl?msg('text51'):msg('text51');
    cancel.onclick=()=>dialog.close();
    dialog.oncancel=event=>{if(confirm.disabled)event.preventDefault();};
    confirm.onclick=async()=>{
      if(confirm.disabled||state.socialUser?.id!==owner)return;
      cancel.disabled=confirm.disabled=true;
      status.textContent=nl?'Kaart verwijderen…':'Deleting map…';
      let photosStarted=false;
      try{
        const db=state.supabase;
        const {data:owned,error:checkError}=await db.from('shared_maps').select('id').eq('id',map.id).eq('owner_id',owner).single();
        if(checkError||!owned)throw new Error('Map unavailable');
        // Storage requires active membership. Include photos beyond the 100 visible places.
        const paths=map.avatar_path?[map.avatar_path]:[];
        if(paths.some(path=>!path.startsWith(map.id+'/')))throw new Error('Invalid map photo path');
        for(let start=0;;start+=100){
          const {data,error}=await db.from('shared_map_places').select('id,photo_path').eq('map_id',map.id)
            .not('photo_path','is',null).order('id').range(start,start+99);
          if(error)throw error;
          for(const row of data){
            if(!row.photo_path.startsWith(map.id+'/'))throw new Error('Invalid map photo path');
            paths.push(row.photo_path);
          }
          if(data.length<100)break;
        }
        for(let i=0;i<paths.length;i+=100){
          photosStarted=true;
          const {error}=await db.storage.from('shared-map-photos').remove(paths.slice(i,i+100));
          if(error)throw error;
        }
        const {data:deleted,error}=await db.from('shared_maps').delete().eq('id',map.id).eq('owner_id',owner).select('id').single();
        if(error||deleted?.id!==map.id)throw new Error('Deletion not confirmed');
      }catch(error){
        status.textContent=nl?'Verwijderen niet bevestigd. Vernieuw de kaarten.':'Deletion not confirmed. Refresh your maps.';
        if(photosStarted)status.textContent+=nl?' Sommige foto’s kunnen al verwijderd zijn.':' Some photos may already have been deleted.';
        return;
      }finally{cancel.disabled=confirm.disabled=false;}
      dialog.close();
      if(state.socialUser?.id!==owner)return;
      state.sharedMapRequestId++;
      state.sharedMaps=state.sharedMaps.filter(item=>item.id!==map.id);
      if(state.activeSharedMap?.id===map.id)closeSharedView();
      else renderSharedMaps();
      if(state.socialChatFriend?.group&&state.socialChatFriend.id===map.id)closeChat();
      setSharedMapStatus(nl?'Kaart verwijderd.':'Map deleted.');
      $('#shared-maps-card').scrollIntoView({block:'start'});
    };
    dialog.showModal();
    cancel.focus();
  }
  async function removeSharedMapPlace(placeId) {
    const map=state.activeSharedMap,place=map?.places.find(item=>item.id===placeId);
    if(!map||!place||!state.supabase)return;
    if(!window.confirm(msg('text147')))return;
    try{
      if(place.photo_path){
        const {error}=await state.supabase.storage.from('shared-map-photos').remove([place.photo_path]);
        if(error)throw error;
      }
      const {error}=await state.supabase.from('shared_map_places').delete().eq('id',placeId).eq('map_id',map.id).select('id').single();
      if(error)throw error;
      await loadSharedMapDetails(map.id);await loadSharedMaps();
      setSharedMapStatus(t('friends.mapPlaceRemoved'));
    }catch(error){setSharedMapStatus(`Could not remove this place: ${error.message}`,true);}
  }

  function openSharedPlaceDetails(placeId) {
    const place=state.activeSharedMap?.places.find(item=>item.id===placeId);
    if(!place)return;
    if(state.detailMap){state.detailMap.remove();state.detailMap=null;}
    const photo=place.photoUrl
      ?`<img src="${escapeHtml(place.photoUrl)}" alt="${escapeHtml(place.place_name)}" referrerpolicy="no-referrer">`
      :'<div class="image-fallback">⌖</div>';
    $('#detail-content').innerHTML=`<div class="detail-photo">${photo}</div><div class="detail-body"><span class="eyebrow">${escapeHtml(state.activeSharedMap.name)}</span><h2 id="detail-title">${escapeHtml(place.place_name)}</h2><div class="detail-address">${escapeHtml(place.place_address||`${Number(place.latitude).toFixed(5)}, ${Number(place.longitude).toFixed(5)}`)}</div>${place.caption?`<div class="detail-note">${escapeHtml(place.caption)}</div>`:''}<div class="detail-meta"><span>${t('friends.mapAddedBy')} ${escapeHtml(place.author?.display_name||place.author?.username||'SpotSave member')}</span><span>${Number(place.latitude).toFixed(5)}, ${Number(place.longitude).toFixed(5)}</span></div><div class="detail-actions"><button class="button button-secondary" id="shared-map-spot-map" type="button">${t('friends.showOnMap')}</button><a class="button button-primary" href="${directionsUrl(place.latitude,place.longitude)}" target="_blank" rel="noopener noreferrer">${t('discover.spinDirections')} ↗</a></div></div>`;
    $('#detail-modal').classList.remove('hidden');
    const mapId=state.activeSharedMap.id;
    $('#shared-map-spot-map').before(sendSpotButton(fromPost(place)));
    $('#shared-map-spot-map').before(action(msg('reply'),()=>{$('#detail-modal').classList.add('hidden');return openMapChat(mapId,place);}));
    $('#shared-map-spot-map').addEventListener('click',()=>showSharedMapPlaceOnMap(placeId));
  }
  function showSharedMapPlaceOnMap(placeId) {
    const place=state.activeSharedMap?.places.find(item=>item.id===placeId);
    if(!place)return;
    state.selected={id:place.id,lat:Number(place.latitude),lng:Number(place.longitude),name:place.place_name,address:place.place_address,source:'shared'};
    updateSelection();drawSelectedMarker();$('#detail-modal').classList.add('hidden');
    switchPage('map');
    window.setTimeout(()=>state.map?.setView([place.latitude,place.longitude],16),100);
  }
  function showActiveSharedMap() {
    const map=state.activeSharedMap;
    if(!map||!state.socialUser)return;
    state.selected=null;
    if(state.selectedMarker){state.selectedMarker.remove();state.selectedMarker=null;}
    updateSelection();switchPage('map');
    window.setTimeout(()=>{
      if(!state.map||state.activeSharedMap?.id!==map.id)return;
      const points=map.places.map(place=>[Number(place.latitude),Number(place.longitude)]);
      if(points.length>1)state.map.fitBounds(points,{padding:[55,55],maxZoom:15});
      else if(points.length===1)state.map.setView(points[0],15);
      else if(state.currentPosition)state.map.setView([state.currentPosition.lat,state.currentPosition.lng],14);
      renderMapMarkers();
    },120);
  }
  async function removeSharedMapMemberFromDetail(userId) {
    if(userId===state.socialUser?.id&&userId===state.activeSharedMap?.owner_id){
      setSharedMapStatus('The map owner cannot leave their own map.',true);return;
    }
    await removeSharedMapMember(userId);
  }
  function handleSharedMapListClick(event) {
    const open=event.target.closest('[data-shared-map-open]');
    if(open)void openSharedMap(open.dataset.sharedMapOpen).then(ok=>{
      if(ok&&state.page==='friends')$('#shared-map-detail').scrollIntoView({block:'start'});
    });
  }
  function handleSharedMapDetailClick(event) {
    const show=event.target.closest('[data-shared-map-show-place]');
    const removePlace=event.target.closest('[data-shared-map-remove-place]');

    const removeMember=event.target.closest('[data-shared-map-remove-member]');
    if(show)showSharedMapPlaceOnMap(show.dataset.sharedMapShowPlace);
    else if(removePlace)void removeSharedMapPlace(removePlace.dataset.sharedMapRemovePlace);

    else if(removeMember)void removeSharedMapMemberFromDetail(removeMember.dataset.sharedMapRemoveMember);
  }
  async function loadSocialFeed(target) {
    const rev=++feedRevision;
    if(!state.supabase||!state.socialUser)return;
    const userId=state.socialUser.id;
    const {data:posts,error}=await state.supabase.from('posts')
      .select('id,direct_to,author_id,place_name,place_address,latitude,longitude,caption,photo_path,created_at,author:profiles!posts_author_id_fkey(username,display_name)')
      .is('direct_to',null).order('created_at',{ascending:false}).limit(library.feedLimit);
    if(error)throw error;
    if(state.socialUser?.id!==userId)return;
    if(typeof target==='string'&&!posts.some(p=>p.id===target)){const {data}=await state.supabase.from('posts').select('id,direct_to,author_id,place_name,place_address,latitude,longitude,caption,photo_path,created_at,author:profiles!posts_author_id_fkey(username,display_name)').is('direct_to',null).eq('id',target).maybeSingle();if(data)posts.unshift(data);}
    const ids=(posts||[]).map(post=>post.id);
    let likes=[],comments=[];
    if(ids.length) {
      const [likeResult,commentResult]=await Promise.all([
        state.supabase.from('post_likes').select('post_id,user_id,profile:profiles!post_likes_user_id_fkey(display_name)').in('post_id',ids),
        state.supabase.from('post_comments').select('id,post_id,author_id,body,created_at,parent_id').in('post_id',ids).order('created_at',{ascending:true})
      ]);
      if(likeResult.error)throw likeResult.error;
      if(commentResult.error)throw commentResult.error;
      likes=likeResult.data||[];comments=commentResult.data||[];
    }
    const commenterIds=[...new Set(comments.map(comment=>comment.author_id))];
    let commenters=new Map();
    if(commenterIds.length) {
      const {data,error:commenterError}=await state.supabase.from('profiles')
        .select('id,username,display_name').in('id',commenterIds);
      if(commenterError)throw commenterError;
      if(state.socialUser?.id!==userId)return;
      commenters=new Map((data||[]).map(profile=>[profile.id,profile]));
    }
    const paths=posts.map(p=>p.photo_path).filter(Boolean);
    const photos=new Map();
    if(paths.length){
      const signed=await state.supabase.storage.from('feed-photos').createSignedUrls(paths,600);
      for(const row of signed.data||[])if(row.signedUrl)photos.set(row.path,row);
    }
    const postsWithDetails=await Promise.all((posts||[]).map(async post=>{
      const photoResult={data:photos.get(post.photo_path),error:null};
      if(photoResult.error)console.warn('A shared photo could not be opened:',photoResult.error.message);
      return{
        ...post,
        author:Array.isArray(post.author)?post.author[0]:post.author,
        photoUrl:photoResult.data?.signedUrl||'',
        likes:likes.filter(like=>like.post_id===post.id),
        comments:comments.filter(comment=>comment.post_id===post.id).map(comment=>({...comment,author:commenters.get(comment.author_id)}))
      };
    }));
    if(state.socialUser?.id!==userId)return;
    if(rev!==feedRevision)return;
    state.socialPosts=postsWithDetails;renderHome();
    const more=$('#feed-more');more.replaceChildren();if(postsWithDetails.length>=library.feedLimit)more.append(action(msg('more'),async()=>{library.feedLimit+=20;await loadSocialFeed();}));
    renderSocialFeed();if(state.page==='discover')renderDiscover();
  }
  function renderSocialFeed() {
    const feed=$('#social-feed');
    if(!feed)return;
    feed.replaceChildren();
    if(!state.socialUser) {
      feed.innerHTML='<div class="social-empty">Shared places from friends aren’t available yet. Your own saved places are on Home.</div>';
      return;
    }
    if(!state.socialPosts.length) {
      feed.innerHTML='<div class="social-empty">'+t("trip.emptyFeed")+'</div>';
      return;
    }
    state.socialPosts.forEach(post=>{
      const author=post.author||{};
      const liked=post.likes.some(like=>like.user_id===state.socialUser.id);
      const photo=post.photoUrl?`<div class="social-post-photo"><img src="${escapeHtml(post.photoUrl)}" alt="${escapeHtml(post.place_name)}" loading="lazy"></div>`:'';
      const comments=post.comments.map(comment=>`<div class="social-post-comment"><strong>${escapeHtml(comment.author?.display_name||comment.author?.username||'SpotSave friend')}</strong> ${escapeHtml(comment.body)}</div>`).join('');
      const card=document.createElement('article');card.className='social-post';
      card.innerHTML=`<div class="social-post-header"><div class="friend-avatar">${escapeHtml((author.display_name||author.username||'S').trim().charAt(0).toUpperCase())}</div><div><strong>${escapeHtml(author.display_name||author.username||'SpotSave friend')}</strong><small>@${escapeHtml(author.username||'member')} · ${timeLabel(post.created_at)}</small></div></div>${photo}<div class="social-post-body"><h5>${escapeHtml(post.place_name)}</h5><p>${escapeHtml(post.place_address||`${Number(post.latitude).toFixed(5)}, ${Number(post.longitude).toFixed(5)}`)}</p>${post.caption?`<div class="feed-note">${escapeHtml(post.caption)}</div>`:''}<div class="social-post-actions"><button class="feed-action${liked?' liked':''}" data-social-like="${escapeHtml(post.id)}">${liked?'♥':'♡'} <span>${post.likes.length} likes</span></button><a class="feed-action" href="${directionsUrl(post.latitude,post.longitude)}" target="_blank" rel="noopener noreferrer">↗ <span>${msg('text106')}</span></a></div><div class="social-post-comments">${comments}<form class="feed-comment-form" data-social-comment="${escapeHtml(post.id)}"><input name="comment" maxlength="1000" required placeholder="${msg('text144')}" aria-label="Write a comment"><button class="text-link" type="submit">Post</button></form></div></div>`;
      const img=$('img',card);
      if(img)img.addEventListener('error',()=>img.closest('.social-post-photo')?.remove(),{once:true});
      socialActions(card,post);
      safetyActions(card,post.author_id,'post',post.id,author.display_name);
      if(post.author_id===state.socialUser.id)safetyButton(card,msg('text159'),()=>removeFeedPost(post));
      $$('.social-post-comment',card).forEach((row,i)=>{const c=post.comments[i];safetyActions(row,c.author_id,'comment',c.id,c.author?.display_name);});
      feed.append(card);
    });
  }
  async function shareLatestSavedPlace() {
    if(!state.supabase||!state.socialUser)return;
    if(!state.places.length){setSocialStatus('Save a place on this device before sharing it.',true);return;}
    if(!state.socialFriends.length){setSocialStatus('Add and accept a SpotSave friend before sharing a place.',true);return;}
    const place=state.places[0];
    if(!window.confirm(`Share “${place.name}” including exact coordinates, notes and photo with current and future accepted friends?`))return;
    const postId=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let photoPath='';
    try {
      if(place.photo) {
        const photo=await prepareSharedPhoto(place.photo),extension='jpg';
        photoPath=`${state.socialUser.id}/${postId}.${extension}`;
        const {error:uploadError}=await state.supabase.storage.from('feed-photos').upload(photoPath,photo,{
          contentType:photo.type,upsert:false
        });
        if(uploadError)throw uploadError;
      }
      const {error}=await state.supabase.from('posts').insert({
        id:postId,author_id:state.socialUser.id,place_name:place.name,place_address:String(place.address||'').slice(0,300),
        latitude:place.lat,longitude:place.lng,caption:place.note||'',photo_path:photoPath||null
      });
      if(error)throw error;
      await loadSocialFeed();
      setSocialStatus(`“${place.name}” was shared with your accepted friends.`);
    } catch(error) {
      if(photoPath) {
        const {error:removeError}=await state.supabase.storage.from('feed-photos').remove([photoPath]);
        if(removeError)console.warn('An unused uploaded photo could not be removed:',removeError.message);
      }
      setSocialStatus(`Could not share this place: ${error.message}`,true);
    }
  }
  async function toggleSocialLike(postId) {
    if(!state.supabase||!state.socialUser)return;
    const post=state.socialPosts.find(item=>item.id===postId);if(!post)return;
    const alreadyLiked=post.likes.some(like=>like.user_id===state.socialUser.id);
    const result=alreadyLiked
      ?await state.supabase.from('post_likes').delete().eq('post_id',postId).eq('user_id',state.socialUser.id)
      :await state.supabase.from('post_likes').insert({post_id:postId,user_id:state.socialUser.id});
    if(result.error){setSocialStatus(`Could not update your like: ${result.error.message}`,true);return;}
    await loadSocialFeed();
  }
  async function addSocialComment(event,form) {
    event.preventDefault();
    if(!state.supabase||!state.socialUser)return;
    const input=$('input[name="comment"]',form),body=input.value.trim();
    if(!body)return;
    const {error}=await state.supabase.from('post_comments').insert({
      post_id:form.dataset.socialComment,author_id:state.socialUser.id,body
    });
    if(error){setSocialStatus(`Could not post your comment: ${error.message}`,true);return;}
    await loadSocialFeed();
  }
  const conversations={cards:new Map(),latest:new Map(),version:0,inboxVersion:0};
  function showBadges(){
    const visible=new Set([...state.sharedMaps.map(m=>threadKey(true,m.id)),...state.socialFriends.map(e=>threadKey(false,e.profile.id))]);
    const muted=mutedChatKeys();
    let chats=0;
    for(const key of visible)if(!muted.has(key))chats+=Number(conversations.latest.get(key)?.unread||0);
    const inbox=library.notices.filter(n=>!n.seen).length;
    for(const b of $$('.ss-badge')){
      const count=b.closest('.nav-item')?chats:inbox;
      b.hidden=count===0;b.textContent=count?String(count):'';
    }
    const count=state.socialRequests.length;
    $('#friend-invites').textContent=count?' ('+count+')':'';
  }
  const threadKey=(group,id)=>(group?'room:':'dm:')+id;
  function mutedChatKeys(){
    try{
      const saved=JSON.parse(localStorage.getItem(scopedKey('spotsave-muted-chats'))||'[]');
      return new Set(Array.isArray(saved)?saved.filter(key=>typeof key==='string'):[]);
    }catch{return new Set();}
  }
  function setChatMuted(key,muted){
    const next=mutedChatKeys();
    if(muted)next.add(key);else next.delete(key);
    try{localStorage.setItem(scopedKey('spotsave-muted-chats'),JSON.stringify([...next]));}
    catch(error){toast(`Could not save chat settings: ${error.message}`,true);return;}
    renderChats();
  }
  function directChatPhotos(){
    try{
      const saved=JSON.parse(localStorage.getItem(scopedKey('spotsave-direct-chat-photos'))||'{}');
      return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
    }catch{return {};}
  }
  function directChatPhoto(id){
    const photo=directChatPhotos()[id];
    return typeof photo==='string'&&photo.startsWith('data:image/jpeg;base64,')?photo:'';
  }
  function saveDirectChatPhoto(id,photo){
    const photos=directChatPhotos();
    if(photo)photos[id]=photo;else delete photos[id];
    try{localStorage.setItem(scopedKey('spotsave-direct-chat-photos'),JSON.stringify(photos));}
    catch(error){throw new Error(state.language==='nl'?'Deze chatfoto past niet op dit apparaat.':'This chat photo does not fit on this device.');}
  }
  async function loadOverview(){
    const db=state.supabase,uid=verifiedId,version=++conversations.version;
    if(!uid||!db?.rpc)return;
    try{
      const data=await checked(db.rpc('chat_overview'));
      if(uid!==verifiedId||version!==conversations.version)return;
      conversations.latest=new Map(data.map(r=>[threadKey(r.is_room,r.destination),r]));
      renderChats();
    }catch(error){console.warn('Chat overview unavailable');}
  }
  async function loadCards(){
    const uid=verifiedId,db=state.supabase;
    if(!uid||!db?.rpc)return;
    const rows=await checked(db.from('friend_cards').select('user_id,avatar,presence,active_at'));
    if(uid!==verifiedId)return;
    conversations.cards=new Map(rows.map(r=>[r.user_id,r]));
    renderChats();
  }
  async function presencePulse(){
    const uid=verifiedId,db=state.supabase;
    if(!uid||!db?.rpc)return;
    if(conversations.cards.get(uid)?.presence)await checked(db.rpc('chat_presence',{online:!document.hidden}));
    if(state.page==='friends'&&!document.hidden){
      const rows=await checked(db.from('friend_cards').select('user_id,presence,active_at'));
      if(uid!==verifiedId)return;
      conversations.cards=new Map(rows.map(r=>[r.user_id,{...conversations.cards.get(r.user_id),...r}]));
      renderChats();
    }
  }
  async function chatPreferences(){
    const body=sheet(msg('chatPreferences'));
    await loadCards();
    const card=conversations.cards.get(verifiedId);
    const photo=input('checkbox',!!card?.avatar),online=input('checkbox',!!card?.presence);
    body.append(el('p','',msg('presenceHint')),field(msg('showPhoto'),photo),field(msg('showPresence'),online),
      action(msg('save'),async()=>{
        const avatar=photo.checked?(state.profile.avatar?.split(',')[1]||card?.avatar):null;
        if(photo.checked&&!avatar){$('#ss-dialog .ss-status').textContent=msg('noAvatar');return;}
        await checked(state.supabase.from('friend_cards').upsert({user_id:verifiedId,avatar,presence:online.checked}));
        await loadCards();await presencePulse();closeSheet();toast(msg('saved'));
      },'ss-action primary'));
  }
  function openDirectChatSettings(){
    const chat=state.socialChatFriend;
    if(!chat||chat.group||!state.socialUser)return;
    const content=sheet((state.language==='nl'?'Chatinstellingen':'Chat settings')+' · '+chat.name);
    const current=directChatPhoto(chat.id);
    const photoPreview=el('img','direct-chat-settings-photo-preview');
    photoPreview.alt=state.language==='nl'?'Voorbeeld van de chatfoto':'Chat photo preview';
    photoPreview.hidden=!current;
    if(current)photoPreview.src=current;
    const photoStatus=el('small','group-settings-photo-status',current
      ?(state.language==='nl'?'Huidige chatfoto':'Current chat photo')
      :(state.language==='nl'?'Geen chatfoto ingesteld':'No chat photo set'));
    const picker=imageField();
    picker.setAttribute('aria-label',state.language==='nl'?'Kies een chatfoto':'Choose a chat photo');
    let pendingPhoto='',removePhoto=false;
    picker.onchange=async()=>{
      const file=picker.files?.[0];
      if(!file)return;
      try{
        pendingPhoto='data:image/jpeg;base64,'+await compressChatPhoto(file);removePhoto=false;
        photoPreview.src=pendingPhoto;photoPreview.hidden=false;photoStatus.textContent=file.name;
      }catch{
        pendingPhoto='';picker.value='';photoStatus.textContent=state.language==='nl'?'Kies een afbeelding onder 20 MB.':'Choose an image smaller than 20 MB.';
      }
    };
    const mute=input('checkbox',mutedChatKeys().has(threadKey(false,chat.id)));
    mute.onchange=()=>setChatMuted(threadKey(false,chat.id),mute.checked);
    content.append(field(state.language==='nl'?'Chatfoto':'Chat photo',picker),photoPreview,photoStatus,
      field(state.language==='nl'?'Meldingen dempen':'Mute this chat',mute));
    if(current)content.append(action(state.language==='nl'?'Chatfoto verwijderen':'Remove chat photo',()=>{
      pendingPhoto='';removePhoto=true;picker.value='';photoPreview.hidden=true;
      photoStatus.textContent=state.language==='nl'?'Chatfoto wordt verwijderd na opslaan.':'Chat photo will be removed when saved.';
    }));
    content.append(action(state.language==='nl'?'Wijzigingen opslaan':'Save changes',async()=>{
      if(pendingPhoto)saveDirectChatPhoto(chat.id,pendingPhoto);
      else if(removePhoto)saveDirectChatPhoto(chat.id,'');
      closeSheet();renderChats();
      if(state.socialChatFriend===chat)$('#social-chat-title').replaceChildren(face(chat.id,chat.name,false),el('span','',chat.name));
    },'ss-action primary'));
  }
  function chatTime(stamp,short=false){
    const date=new Date(stamp),today=date.toDateString()===new Date().toDateString();
    const day=today?'':date.toLocaleDateString(state.language,{day:'numeric',month:'short'});
    if(short&&day)return day;
    return [day,date.toLocaleTimeString(state.language,{hour:'2-digit',minute:'2-digit',hour12:false})].filter(Boolean).join(' · ');
  }
  function face(id,name,group){
    const node=el('span','chat-face'+(group?' room':'')),card=!group&&conversations.cards.get(id),map=group&&state.sharedMaps.find(item=>item.id===id);
    const avatar=group?map?.avatarUrl:directChatPhoto(id)||(card?.avatar?`data:image/jpeg;base64,${card.avatar}`:'');
    if(avatar){const img=el('img');img.alt='';img.src=avatar;if(group)img.addEventListener('error',()=>img.replaceWith(document.createTextNode(map?.icon||'📍')),{once:true});node.append(img);}
    else if(group)node.textContent=map?.icon||'📍';
    else node.textContent=name.trim().split(/\s+/).slice(0,2).map(p=>Array.from(p)[0]).join('').toUpperCase();
    if(card?.presence&&Date.now()-Date.parse(card.active_at)<120000){
      node.classList.add('online');node.title='Online';node.setAttribute('aria-label','Online');
    }
    return node;
  }
  function renderChats(){
    const list=$('#chat-list');
    if(!list)return;
    list.replaceChildren();showBadges();
    if(!state.socialUser){if(state.socialChatFriend)closeChat();return;}
    const muted=mutedChatKeys();
    const term=$('#chat-filter').value.trim().toLowerCase().replace(/^@/,'');
    const entries=[
      ...state.sharedMaps.map(m=>({id:m.id,name:m.name,icon:m.icon||'📍',group:true,subtitle:msg('groupChat')+' · '+m.members.length})),
      ...state.socialFriends.map(({profile:p})=>({id:p.id,name:p.display_name||p.username,group:false,subtitle:'@'+p.username}))
    ];
    for(const entry of entries)entry.last=conversations.latest.get(threadKey(entry.group,entry.id));
    entries.sort((a,b)=>(Date.parse(b.last?.last_at)||0)-(Date.parse(a.last?.last_at)||0)||a.name.localeCompare(b.name));
    let heading='';
    for(const {id,name,group,subtitle,last} of entries){
      if(term&&!(name+' '+subtitle).toLowerCase().includes(term))continue;
      const title=msg(last?'chatRecent':'roster');
      if(heading!==title){list.append(el('h3','chat-heading',title));heading=title;}
      const unread=Number(last?.unread||0);
      const row=el('div','thread-row'),open=action('',()=>group?openMapChat(id):openSocialChat(id),'thread-open');
      const copy=el('span','thread-copy'),meta=el('span','thread-meta');
      copy.append(el('strong','',name),el('small','',last?.preview||subtitle));
      if(last)meta.append(el('small','',chatTime(last.last_at,true)));
      if(unread&&!muted.has(threadKey(group,id))){
        const badge=el('b','thread-count',unread>99?'99+':unread);
        badge.setAttribute('aria-label',unread+' '+msg('unreadChat'));meta.append(badge);
      }
      open.append(face(id,name,group),copy,meta);row.append(open);

      list.append(row);
    }
    if(!list.childElementCount)list.append(el('p','ss-empty',msg(term?'noChat':'emptyChats')));
    const c=state.socialChatFriend;
    if(c&&!entries.some(x=>x.group===!!c.group&&x.id===c.id))closeChat();
  }
  async function markChatRead(c,items){
    if(!items.length||!state.supabase.rpc||document.hidden||state.socialChatFriend!==c||$('#ss-dialog').open)return;
    const stamp=c.lastStamp||items.at(-1).created_at;
    if(c.read===stamp||c.marking)return;
    c.marking=true;
    try{
      await checked(state.supabase.rpc('read_chat',{destination:c.id,is_room:!!c.group,until_time:stamp}));
      if(c.user!==verifiedId)return;
      c.read=stamp;
      const last=conversations.latest.get(threadKey(c.group,c.id));
      if(last&&Date.parse(last.last_at)<=Date.parse(stamp))last.unread=0;
      renderChats();
      await Promise.all([loadOverview(),refreshInbox()]);
    }finally{
      c.marking=false;
      if(c.lastStamp!==stamp&&c.visibleItems&&atChatEnd())void markChatRead(c,c.visibleItems).catch(showProblem);
    }
  }
  function atChatEnd(){
    const list=$('#social-messages');
    return list.scrollHeight-list.scrollTop-list.clientHeight<20;
  }
  async function compressChatPhoto(file){
    if(!file.type.startsWith('image/')||file.size>20971520)throw Error();
    const decoded=await decodePhoto(file),image=decoded.image;
    try{
      for(const size of [1440,1080,800,540]){
        const scale=Math.min(1,size/Math.max(image.width,image.height)),canvas=el('canvas');
        canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL('image/jpeg',.78).split(',')[1];
        if(data.length<=550000)return data;
      }
      throw Error();
    }finally{decoded.close();}
  }
  function photoComposer(){
    const c=state.socialChatFriend;
    if(!c)return;
    const body=sheet(msg('picTo')+' '+c.name),picker=imageField(),preview=el('img','chat-preview');
    preview.hidden=true;
    const send=action(msg('send'),async()=>{
      if(c!==state.socialChatFriend||c.user!==verifiedId||!picture)return;
      const x=c.reply;
      await checked(state.supabase.rpc('chat_photo',{destination:c.id,is_room:!!c.group,picture,
        parent:x&&!x.spot&&!x.post_id?x.id:null,spot:c.group?(x?.spot?x.id:x?.place_ref||null):null}));
      if(c!==state.socialChatFriend)return;
      closeSheet();setReply(c,null);c.follow=true;await loadSocialMessages();
    },'ss-action primary');
    let picture;
    send.disabled=true;preview.alt=msg('picture');
    picker.onchange=async()=>{
      const file=picker.files[0];picture=null;preview.hidden=true;send.disabled=true;
      if(!file)return;
      picker.disabled=true;
      try{
        picture=await compressChatPhoto(file);
        preview.src='data:image/jpeg;base64,'+picture;preview.hidden=false;send.disabled=false;
      }catch{toast(msg('picError'),true);}
      finally{picker.disabled=false;}
    };
    body.append(el('small','',c.group?msg('mapAudience'):msg('chatAudience')),field(msg('newPhoto'),picker),preview,send);
  }
  function chatImage(c,id){
    const host=el('div','chat-media');
    const load=async()=>{
      const photo=c.images.get(id)||'data:image/jpeg;base64,'+(await checked(state.supabase.from('chat_images').select('jpeg').eq(c.group?'idea':'dm',id).single())).jpeg;
      if(state.socialChatFriend!==c||!host.isConnected)return;
      if(c.images.size>=20)c.images.delete(c.images.keys().next().value);
      c.images.set(id,photo);
      const img=el('img');img.src=photo;img.alt=msg('picture');
      const button=action('',()=>{const copy=img.cloneNode();copy.className='chat-preview';sheet(msg('picture')).append(copy);},'photo-open');
      button.append(img);host.replaceChildren(button);
    };
    host.append(action(msg('retryPic'),load));
    c.observer.observe(host);
    host.fetchPhoto=()=>load().catch(()=>{});
    return host;
  }
  const chatPaths={
    back:'M15 5l-7 7 7 7',refresh:'M20 5v6h-6 M20 11a8 8 0 1 0-1.6 6',
    down:'M12 4v16m-7-7 7 7 7-7',send:'M12 20V4m-7 7 7-7 7 7',
    camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    reply:'M10 6 3 12l7 6v-4c5 0 8 1 11 5-1-8-4-10-11-10z',
    heart:'M12 21 3.8 13A5.6 5.6 0 0 1 12 5.4 5.6 5.6 0 0 1 20.2 13Z',
    idea:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4',
    place:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    shared:'M5 4h14v17l-7-5-7 5z',settings:'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-6 1.1 2.4 2.6.7 2.2-1.1 2.2 2.2-1.1 2.2.7 2.6 2.4 1.1v3.1l-2.4 1.1-.7 2.6 1.1 2.2-2.2 2.2-2.2-1.1-2.6.7L12 23l-1.1-2.4-2.6-.7-2.2 1.1-2.2-2.2L5 16.6l-.7-2.6L2 12.9V9.8l2.3-1.1L5 6.1 3.9 3.9l2.2-2.2 2.2 1.1 2.6-.7z'
  };
  function chatIcon(key,size=22,filled=false){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:size,height:size,stroke:'currentColor',fill:filled?'currentColor':'none','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(k,v);
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',chatPaths[key]);svg.append(path);return svg;
  }
  function chatControl(button,key,label,size){
    button.replaceChildren(chatIcon(key,size));button.title=label;button.setAttribute('aria-label',label);
    return button;
  }
  function fitConversation(){
    if(!state.socialChatFriend)return;
    const viewport=window.visualViewport;
    if(viewport&&viewport.scale!==1)return;
    const list=$('#social-messages'),follow=state.socialChatFriend.pinned??atChatEnd();
    const page=$('#page-friends');
    page.style.setProperty('--chat-top',(viewport?.offsetTop||0)+'px');
    page.style.setProperty('--chat-height',(viewport?.height||innerHeight)+'px');
    if(follow){
      const chat=state.socialChatFriend;
      jumpToNewest();
      requestAnimationFrame(()=>{if(chat===state.socialChatFriend&&chat.pinned)jumpToNewest();});
    }
  }
  function jumpToNewest(){
    if(state.socialChatFriend)state.socialChatFriend.pinned=true;
    const list=$('#social-messages');
    list.scrollTop=list.scrollHeight;
    if(state.socialChatFriend)state.socialChatFriend.listHeight=list.clientHeight;
    $('#jump-chat').hidden=true;
  }
  function closeChat(){
    state.socialChatFriend?.observer?.disconnect();
    if(document.activeElement===$('#social-message-input'))document.activeElement.blur();
    state.socialChatFriend=null;
    renderSocialChat();
  }
  function renderSocialChat(){
    const closed=!state.socialChatFriend;
    document.body.classList.toggle('chat-open',!closed);
    $('#jump-chat').hidden=true;
    $('#social-chat').classList.toggle('hidden',closed);
    $('#chat-panel').classList.toggle('has-thread',!closed);
    $('#page-friends').classList.toggle('in-conversation',!closed);
    if(closed){
      $('#chat-audience').textContent='';$('#social-message-input').value='';
      $('#send-status').textContent='';$('#chat-warning').textContent='';
      for(const id of ['social-messages','chat-reply','chat-tools','social-chat-title'])$('#'+id).replaceChildren();
    }
  }
  function openSocialChat(id,target){
    const edge=state.socialFriends.find(f=>f.profile.id===id);
    if(!edge)return toast(msg('unavailable'),true);
    return enterChat({id,friendshipId:edge.id,name:edge.profile.display_name||edge.profile.username,target});
  }
  function openMapChat(id,place,target){
    const map=state.sharedMaps.find(m=>m.id===id);
    if(!map)return toast(msg('unavailable'),true);
    return enterChat({id,name:map.name,icon:map.icon||'📍',group:true,target:target||place?.id},place);
  }
  async function enterChat(c,place){
    closeSheet();
    if(state.page!=='friends')switchPage('friends');
    friendScreen('list');
    c.limit=80;c.version=0;c.user=verifiedId;
    c.images=new Map();c.follow=true;
    c.observer=new IntersectionObserver(events=>{
      for(const entry of events)if(entry.isIntersecting){
        c.observer.unobserve(entry.target);void entry.target.fetchPhoto();
      }
    },{root:$('#social-messages'),rootMargin:'120px'});
    state.socialChatFriend=c;
    renderSocialChat();
    $('#social-chat-title').replaceChildren(face(c.id,c.name,c.group),el('span','',c.group?(c.icon||'📍')+' '+c.name:c.name));
    $('#social-chat-title').classList.toggle('is-group-chat-title',Boolean(c.group));
    $('#social-chat-title').setAttribute('role',c.group?'button':'heading');
    $('#social-chat-title').setAttribute('tabindex',c.group?'0':'-1');
    $('#social-chat-title').onclick=()=>c.group?openGroupMapSettings():openDirectChatSettings();
    $('#social-chat-title').onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();c.group?openGroupMapSettings():openDirectChatSettings();}};
    const mapSettings=$('#social-map-settings');
    mapSettings.hidden=false;
    chatControl(mapSettings,'settings',c.group?(state.language==='nl'?'Groepsmapinstellingen':'Group map settings'):(state.language==='nl'?'Chatinstellingen':'Chat settings'),22);
    mapSettings.onclick=()=>c.group?openGroupMapSettings():openDirectChatSettings();
    $('#social-message-input').maxLength=1000;
    const tools=$('#chat-tools');
    $('#chat-audience').textContent=c.group?msg('mapAudience'):msg('chatAudience');
    tools.append(
      action(msg('addIdea'),()=>chatIdea(c),'ss-action chat-idea'),
      action(msg('addSpot'),()=>shareInChat(c),'ss-action chat-spot'),
      action(msg('chatShared'),()=>conversationItems(c),'ss-action chat-shared'));
    for(const [i,key] of ['idea','place','shared'].entries())tools.children[i].prepend(chatIcon(key,17));
    chatControl($('#social-close-chat'),'back',msg('backChats'),28);
    chatControl($('#social-refresh-messages'),'refresh',t('trip.refresh'));
    chatControl($('#jump-chat'),'down',state.language==='nl'?'Naar nieuwste bericht':'Latest message');
    chatControl($('#chat-camera'),'camera',msg('picture'),25);
    chatControl($('#social-message-form button[type=submit]'),'send',t('simple.send'));
    $('#social-message-input').setAttribute('aria-label',t('simple.message'));
    fitConversation();
    $('#social-close-chat').focus({preventScroll:true});
    if(place)setReply(c,{...place,spot:true});

    await loadSocialMessages();

  }
  function setReply(c,item){
    if(c!==state.socialChatFriend)return;
    c.reply=item;
    const bar=$('#chat-reply');bar.replaceChildren();
    if(!item)return;
    bar.append(el('span','',msg('reply')+' · '+(item.place_name||item.body).slice(0,90)),action('×',()=>setReply(c,null)));
    $('#social-message-input').focus();
  }
  async function chatData(c){
    const db=state.supabase,pair=(a,b)=>'and('+a+'.eq.'+c.user+','+b+'.eq.'+c.id+'),and('+a+'.eq.'+c.id+','+b+'.eq.'+c.user+')';
    const recent=q=>checked(q.order('created_at',{ascending:false}).limit(c.limit));
    const issues=[];
    const optional=async task=>{try{return await task();}catch(e){issues.push(e);return [];}};
    const selectMessages=fields=>recent(c.group
      ?db.from('shared_map_ideas').select(fields).eq('map_id',c.id)
      :db.from('direct_messages').select(fields).or(pair('sender_id','recipient_id')));
    const basic=c.group?'id,author_id,body,created_at':'id,sender_id,body,created_at';
    const [messages,places]=await Promise.all([
      selectMessages(basic+',reply_id,heart'+(c.group?',chat,place_ref':'')).catch(e=>{
        if(!schemaError(e))throw e;
        issues.push(e);return selectMessages(basic);
      }),
      optional(()=>recent(c.group
        ?db.from('shared_map_places').select('id,added_by,place_name,place_address,latitude,longitude,caption,photo_path,created_at').eq('map_id',c.id)
        :db.from('posts').select('id,author_id,place_name,place_address,latitude,longitude,caption,photo_path,created_at').or(pair('author_id','direct_to'))))
    ]);
    const ids=places.map(p=>p.id),paths=places.map(p=>p.photo_path).filter(Boolean);
    const [comments,likes,photos]=await Promise.all([
      !c.group&&ids.length?optional(()=>recent(db.from('post_comments').select('id,post_id,author_id,body,parent_id,created_at').in('post_id',ids))):[],
      !c.group&&ids.length?optional(()=>checked(db.from('post_likes').select('user_id,post_id,created_at').in('post_id',ids))):[],
      paths.length?optional(()=>checked(db.storage.from(c.group?'shared-map-photos':'feed-photos').createSignedUrls(paths,600))):[]
    ]);
    for(const m of messages){
      m.idea=c.group?m.chat===false:m.body.startsWith(ideaPrefix)&&m.body.length>ideaPrefix.length;
      if(m.idea&&!c.group)m.body=m.body.slice(ideaPrefix.length);
    }
    const items=[...messages,...comments,...places.map(p=>({...p,spot:true,photoUrl:photos.find(x=>x.path===p.photo_path)?.signedUrl}))];
    const stamps=[...items,...likes].map(x=>x.created_at).filter(Boolean).sort();
    return {items:items.sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)),likes,more:[messages,places,comments].some(rows=>rows.length===c.limit),issues,lastStamp:stamps.at(-1)};
  }
  async function loadSocialMessages(){
    const c=state.socialChatFriend,list=$('#social-messages');
    if(!c||!state.socialUser)return;
    const revision=++c.version,valid=()=>state.socialChatFriend===c&&verifiedId===c.user&&revision===c.version;
    if(!c.visibleItems)list.textContent=msg('loading');
    try{
      const {items,likes,more,issues,lastStamp}=await chatData(c);
      if(!valid())return;
      c.lastStamp=lastStamp;
      $('#chat-warning').textContent=issues.length?problemText(issues[0]):'';
      const map=c.group&&state.sharedMaps.find(m=>m.id===c.id);
      const name=id=>id===c.user?t('friends.you'):!c.group?c.name:map?.members.find(m=>m.user_id===id)?.profile?.display_name||msg('private');
      const byId=new Map(items.map(x=>[x.id,x]));
      const sender=x=>x.sender_id||x.author_id||x.added_by;
      c.observer.disconnect();
      const rows=document.createDocumentFragment();
      if(c.reply&&!byId.has(c.reply.id)&&!more)setReply(c,null);
      if(more&&c.limit<1000)rows.append(action(msg('more'),()=>{c.older=true;c.limit=Math.min(1000,c.limit+80);return loadSocialMessages();}));
      let previous;
      for(const x of items){
        if(x.heart)continue;
        const id=sender(x),row=el('article','social-message'+(id===c.user?' own':''));
        row.dataset.item=x.id;
        const grouped=previous&&sender(previous)===id&&Date.parse(x.created_at)-Date.parse(previous.created_at)<180000;
        if(grouped)row.classList.add('continuation');
        if(c.group&&id!==c.user&&!grouped)row.append(el('small','sender',name(id)));
        previous=x;
        if(x.idea){row.classList.add('idea-card');row.append(el('strong','idea-title','💡 '+msg('idea')));}
        const parent=byId.get(x.reply_id||x.parent_id||x.place_ref||x.post_id);
        if(parent)row.append(el('blockquote','',parent.place_name||parent.body.slice(0,100)));
        const attachment=x.body==='📷';
        if(attachment)row.append(chatImage(c,x.id));
        if(x.spot){
          if(x.photoUrl){const img=el('img');img.src=x.photoUrl;img.alt='';img.loading='lazy';row.append(img);}
          const a=el('a','',x.place_name+' ↗');a.href=directionsUrl(x.latitude,x.longitude);a.target='_blank';a.rel='noopener noreferrer';
          row.append(a,el('small','',x.place_address),action(msg('save'),async()=>{await keepPlace(fromPost(x));toast(msg('saved'));}),action(msg('outing'),()=>chooseOuting([fromPost(x)])));
        }
        if(!attachment&&(x.body||x.caption))row.append(el('p','',x.body||x.caption));
        if(!attachment&&!x.idea&&!x.spot&&!x.post_id&&!parent)row.classList.add('plain-line');
        const tools=el('div','chat-buttons');
        const reply=chatControl(action('',()=>setReply(c,x),'msg-tool reply-tool'),'reply',msg('reply'),17);
        tools.append(el('small','chat-clock',chatTime(x.created_at)),reply);
        if(!x.post_id){
          const hearts=x.spot&&!c.group?likes.filter(l=>l.post_id===x.id):items.filter(h=>h.heart&&(h.reply_id||h.place_ref)===x.id);
          const mine=hearts.find(h=>(h.user_id||sender(h))===c.user);
          const heart=action('',()=>chatHeart(c,x,mine),'msg-tool heart-tool');
          heart.setAttribute('aria-pressed',String(!!mine));heart.append(chatIcon('heart',17,!!mine));
          if(hearts.length)heart.append(String(hearts.length));
          heart.setAttribute('aria-label',msg('like')+' '+hearts.length);
          tools.append(heart);
          if(hearts.length)tools.append(el('small','reaction-names',hearts.map(h=>name(h.user_id||sender(h))).join(', ')));
        }
        if(x.idea&&c.group&&(id===c.user||map?.owner_id===c.user)){
          tools.append(action(msg('delete'),async()=>{
            if(c!==state.socialChatFriend||!confirm(t('friends.removeIdea')+'?'))return;
            await checked(state.supabase.from('shared_map_ideas').delete().eq('map_id',c.id).eq('id',x.id));
            await loadSocialMessages();void loadOverview();
          }));
        }
        if(!c.group&&id===c.user&&(x.spot||x.post_id)){
          if(x.post_id)tools.append(action(msg('edit'),async()=>{
            const next=prompt(msg('edit'),x.body)?.trim();
            if(!next||next===x.body)return;
            if(next.length>1000)return toast(msg('tooLong'),true);
            await checked(state.supabase.from('post_comments').update({body:next}).eq('id',x.id).select('id').single());
            await loadSocialMessages();void loadOverview();
          }));
          tools.append(action(msg('delete'),async()=>{
            if(x.spot)await removeFeedPost(x);
            else if(confirm(msg('deleteComment')))await checked(state.supabase.from('post_comments').delete().eq('id',x.id).select('id').single());
            await loadSocialMessages();void loadOverview();
          }));
        }
        row.append(tools);
        if(id!==c.user){
          const options=el('details','bubble-menu');options.append(el('summary','','•••'));
          safetyActions(options,id,x.spot?(c.group?'place':'post'):x.post_id?'comment':c.group?'idea':'message',x.id,name(id));
          tools.append(options);
        }
        rows.append(row);
      }
      if(!rows.childElementCount)rows.append(el('p','chat-empty',msg('text108')));
      const bottom=!c.visibleItems||list.scrollHeight-list.scrollTop-list.clientHeight<20,top=list.scrollTop,oldHeight=list.scrollHeight;
      list.replaceChildren(rows);
      const focus=byId.get(c.target);
      const targetId=focus?.heart?(focus.reply_id||focus.place_ref):c.target;
      const target=targetId&&Array.from(list.children).find(row=>row.dataset.item===targetId);
      if(target)target.scrollIntoView({block:'center'});
      else list.scrollTop=bottom||c.follow?list.scrollHeight:top+(c.older?list.scrollHeight-oldHeight:0);
      c.follow=c.older=false;c.target=null;
      c.visibleItems=items;c.more=more;c.listHeight=list.clientHeight;c.pinned=atChatEnd();$('#jump-chat').hidden=c.pinned;
      if(atChatEnd()&&!issues.length)void markChatRead(c,items).catch(showProblem);
      return true;
    }catch(error){
      if(valid()){
        if(!c.visibleItems)list.replaceChildren();
        $('#chat-warning').textContent=problemText(error);
      }
      return false;
    }
  }
  function chatPayload(c,x,body,heart=false){
    const payload=c.group?{map_id:c.id,author_id:c.user,chat:true,body}:{sender_id:c.user,recipient_id:c.id,body};
    if(heart)payload.heart=true;
    if(x&&!x.spot)payload.reply_id=x.id;
    if(c.group&&(x?.spot||x?.place_ref))payload.place_ref=x.spot?x.id:x.place_ref;
    return payload;
  }
  async function chatHeart(c,x,mine){
    if(c!==state.socialChatFriend)return;
    if(!c.group&&x.spot){
      const q=state.supabase.from('post_likes');
      await checked(mine?q.delete().eq('user_id',c.user).eq('post_id',x.id):q.insert({user_id:c.user,post_id:x.id}));
      void loadSocialFeed().catch(showProblem);
    }else{
      const q=state.supabase.from(c.group?'shared_map_ideas':'direct_messages');
      await checked(mine?q.delete().eq('id',mine.id):q.insert(chatPayload(c,x,'♥',true)));
    }
    await loadSocialMessages();
  }
  async function sendSocialMessage(event){
    event.preventDefault();
    const c=state.socialChatFriend,input=$('#social-message-input'),body=input.value.trim();
    if(!c||!body||c.busy||c.user!==verifiedId)return;
    const x=c.reply,button=$('#social-message-form button[type=submit]');
    const status=$('#send-status');status.textContent=msg('sendingNow');
    c.busy=true;button.disabled=true;
    try{
      if(!c.group&&(x?.spot||x?.post_id)){
        await checked(state.supabase.from('post_comments').insert({post_id:x.post_id||x.id,parent_id:x.post_id?x.id:null,author_id:c.user,body}));
        void loadSocialFeed().catch(showProblem);
      }else await checked(state.supabase.from(c.group?'shared_map_ideas':'direct_messages').insert(chatPayload(c,x,body)));
      if(c!==state.socialChatFriend)return;
      if(input.value.trim()===body)input.value='';
      setReply(c,null);c.follow=true;status.textContent=msg('sent');
      const loaded=await loadSocialMessages();
      if(c===state.socialChatFriend)status.textContent=loaded===false?msg('sentRefresh'):'';
      void loadOverview();
    }catch(error){if(c===state.socialChatFriend)status.textContent=problemText(error);}
    finally{button.disabled=false;c.busy=false;}
  }
  // Keep the original map ideas and use the same private message channel for two people.
  const ideaPrefix='💡 ';
  function chatIdea(c){
    const body=sheet(t('friends.addIdea')+' · '+c.name);
    const draft=el('textarea','idea-input');
    draft.maxLength=1000;draft.rows=4;draft.placeholder=t('simple.example');
    const submit=action(t('friends.addIdea'),async()=>{
      const text=draft.value.trim();
      if(!text){draft.focus();return;}
      if(c!==state.socialChatFriend||c.user!==verifiedId)return;
      const record=c.group?{map_id:c.id,author_id:c.user,body:text,chat:false}
        :chatPayload(c,null,ideaPrefix+text);
      await checked(state.supabase.from(c.group?'shared_map_ideas':'direct_messages').insert(record));
      if(c!==state.socialChatFriend)return;
      if(body.isConnected)closeSheet();
      c.follow=true;await loadSocialMessages();void loadOverview();
    },'ss-action primary');
    body.append(el('small','',c.group?msg('mapAudience'):msg('chatAudience')),field(msg('idea'),draft),submit);
    draft.focus();
  }
  function conversationItems(c){
    const body=sheet(msg('sharedHere')+' · '+c.name);
    function draw(){
      if(c!==state.socialChatFriend||!body.isConnected)return;
      body.replaceChildren();
      const items=(c.visibleItems||[]).filter(x=>x.idea||x.spot).reverse();
      if(!items.length)body.append(el('p','',msg('noShared')));
      for(const x of items){
        const button=action('',()=>{
          if(c!==state.socialChatFriend)return;
          closeSheet();
          const row=$('#social-messages [data-item="'+CSS.escape(x.id)+'"]');
          if(!row){toast(msg('unavailable'),true);return;}
          row.scrollIntoView({block:'center'});
          row.animate([{opacity:.4},{opacity:1}],330);
        },'ss-action shared-entry');
        button.append(el('small','',(x.idea?msg('idea'):msg('spotLabel'))+' · '+chatTime(x.created_at)),el('strong','',x.place_name||x.body));
        body.append(button);
      }
      if(c.more&&c.limit<1000)body.append(action(msg('more'),async()=>{
        c.older=true;c.limit=Math.min(1000,c.limit+80);await loadSocialMessages();draw();
      }));
    }
    draw();
  }
  function shareInChat(c){
    const body=sheet(msg('chatShare')+' · '+c.name);
    if(!state.places.length)body.append(el('p','',msg('emptyRecent')));
    for(const p of state.places)body.append(action(p.name,async()=>{
      if(c!==state.socialChatFriend)return;
      if(c.group){
        const map=state.sharedMaps.find(m=>m.id===c.id);
        if(!map)return toast(msg('unavailable'),true);
        const result=await addSharedMapPlace({...p,caption:p.note},map);
        if(!result){if(result===false)showProblem();return;}
      }else{
        if(!confirm(msg('shareWarning')+' · '+c.name))return;
        await sendPrivatePlace(p,c.id);
        void loadSocialFeed().catch(showProblem);
      }
      closeSheet();c.follow=true;await loadSocialMessages();
    }));
  }
  function handleSocialClick(event) {
    const accept=event.target.closest('[data-social-accept]');
    const decline=event.target.closest('[data-social-decline]');
    const add=event.target.closest('[data-social-add]');
    const remove=event.target.closest('[data-social-remove]');
    const message=event.target.closest('[data-social-message]');
    const like=event.target.closest('[data-social-like]');
    if(accept)void handleFriendRequest(accept.dataset.socialAccept,true);
    else if(decline)void handleFriendRequest(decline.dataset.socialDecline,false);
    else if(add)void sendSocialFriendRequest(add.dataset.socialAdd);
    else if(remove)void removeSocialFriend(remove.dataset.socialRemove);
    else if(message)void openSocialChat(message.dataset.socialMessage);
    else if(like)void toggleSocialLike(like.dataset.socialLike);
  }
  function openGroupMapSettings(){
    const chat=state.socialChatFriend;
    const map=chat?.group&&state.sharedMaps.find(item=>item.id===chat.id);
    if(!map||!state.socialUser)return;
    const owner=map.owner_id===state.socialUser?.id;
    const content=sheet((state.language==='nl'?'Groepsmap':'Group map')+' · '+map.name);
    const members=el('div','group-settings-members');
    for(const member of map.members||[]){
      const profile=member.profile||{},person=profile.display_name||profile.username||'SpotSave member';
      const row=el('div','group-settings-member');row.append(el('span','',person+(member.user_id===state.socialUser.id?(state.language==='nl'?' · jij':' · you'):'')));
      if(member.user_id!==map.owner_id&&(owner||member.user_id===state.socialUser.id)){
        const remove=action('×',async()=>{
          if(!confirm(state.language==='nl'?'Deze persoon van de map verwijderen?':'Remove this person from the map?'))return;
          await checked(state.supabase.from('shared_map_members').delete().eq('map_id',map.id).eq('user_id',member.user_id));
          await loadSharedMaps();closeSheet();if(member.user_id===state.socialUser.id)closeChat();else openGroupMapSettings();
        });
        remove.setAttribute('aria-label',state.language==='nl'?`${person} verwijderen uit deze map`:`Remove ${person} from this map`);
        row.append(remove);
      }
      members.append(row);
    }
    if(members.childElementCount)content.append(el('h4','',state.language==='nl'?'Leden':'Members'),members);
    const mute=input('checkbox',mutedChatKeys().has(threadKey(true,map.id)));
    mute.onchange=()=>setChatMuted(threadKey(true,map.id),mute.checked);
    content.append(field(state.language==='nl'?'Meldingen dempen':'Mute this chat',mute));
    if(owner){
      const invite=el('select','group-settings-invite');
      invite.add(new Option(state.language==='nl'?'Vriend toevoegen…':'Add a friend…',''));
      state.socialFriends.filter(friend=>!(map.members||[]).some(member=>member.user_id===friend.profile.id)).forEach(friend=>invite.add(new Option(friend.profile.display_name||friend.profile.username,friend.profile.id)));
      content.append(action(state.language==='nl'?'Persoon toevoegen':'Add person',async()=>{
        if(!invite.value)return;
        await checked(state.supabase.from('shared_map_members').insert({map_id:map.id,user_id:invite.value,added_by:state.socialUser.id}));
        await loadSharedMaps();closeSheet();openGroupMapSettings();
      }));
      content.insertBefore(invite,content.lastChild);
      const name=input('text',map.name),icon=input('text',map.icon||'📍');
      name.maxLength=100;icon.maxLength=8;
      const photoPreview=el('img','group-settings-photo-preview');
      photoPreview.alt=state.language==='nl'?'Voorbeeld van de groepschatfoto':'Group chat photo preview';
      photoPreview.hidden=!map.avatarUrl;
      if(map.avatarUrl)photoPreview.src=map.avatarUrl;
      const photoStatus=el('small','group-settings-photo-status',map.avatarUrl
        ?(state.language==='nl'?'Huidige chatfoto':'Current chat photo')
        :(state.language==='nl'?'Geen chatfoto ingesteld':'No chat photo set'));
      photoStatus.setAttribute('role','status');
      const photoPicker=imageField();
      photoPicker.setAttribute('aria-label',state.language==='nl'?'Kies een chatfoto':'Choose a chat photo');
      let pendingPhoto='',removePhoto=false;
      photoPicker.onchange=async()=>{
        const file=photoPicker.files?.[0];
        if(!file)return;
        try{
          pendingPhoto=await compressChatPhoto(file);removePhoto=false;
          photoPreview.src='data:image/jpeg;base64,'+pendingPhoto;photoPreview.hidden=false;
          photoStatus.textContent=file.name;
        }catch{
          pendingPhoto='';photoPicker.value='';
          photoStatus.textContent=state.language==='nl'?'Kies een afbeelding onder 20 MB.':'Choose an image smaller than 20 MB.';
        }
      };
      content.append(field(state.language==='nl'?'Mapnaam':'Map name',name),field(state.language==='nl'?'Icoon':'Icon',icon),photoPreview,field(state.language==='nl'?'Chatfoto':'Chat photo',photoPicker),photoStatus);
      if(map.avatar_path)content.append(action(state.language==='nl'?'Chatfoto verwijderen':'Remove chat photo',()=>{
        pendingPhoto='';removePhoto=true;photoPicker.value='';photoPreview.hidden=true;
        photoStatus.textContent=state.language==='nl'?'Chatfoto wordt verwijderd na opslaan.':'Chat photo will be removed when you save.';
      }));
      content.append(action(state.language==='nl'?'Wijzigingen opslaan':'Save changes',async()=>{
        const nextName=name.value.trim(),nextIcon=icon.value.trim()||'📍';
        if(!nextName){name.focus();return;}
        let nextAvatarPath=removePhoto?null:map.avatar_path||null,uploadedPath='';
        if(pendingPhoto){
          const bytes=Uint8Array.from(atob(pendingPhoto),character=>character.charCodeAt(0));
          const fileId=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
          uploadedPath=`${map.id}/${state.socialUser.id}/${fileId}.jpg`;
          const {error:uploadError}=await state.supabase.storage.from('shared-map-photos').upload(uploadedPath,new Blob([bytes],{type:'image/jpeg'}),{contentType:'image/jpeg',cacheControl:'3600',upsert:false});
          if(uploadError)throw uploadError;
          nextAvatarPath=uploadedPath;
        }
        const changes={name:nextName,icon:nextIcon};
        if(pendingPhoto||removePhoto||map.avatar_path!==undefined)changes.avatar_path=nextAvatarPath;
        let data,error;
        try{
          ({data,error}=await state.supabase.from('shared_maps').update(changes)
            .eq('id',map.id).eq('owner_id',state.socialUser.id).select('id').single());
          if(error)throw error;
          if(data?.id!==map.id)throw new Error(state.language==='nl'?'Wijzigingen zijn niet opgeslagen.':'Changes were not saved.');
        }catch(saveError){
          if(uploadedPath)try{await state.supabase.storage.from('shared-map-photos').remove([uploadedPath]);}catch(cleanupError){console.warn('Unused group photo could not be removed:',cleanupError.message);}
          throw saveError;
        }
        if(map.avatar_path&&map.avatar_path!==nextAvatarPath){
          const {error:removeError}=await state.supabase.storage.from('shared-map-photos').remove([map.avatar_path]);
          if(removeError)console.warn('Previous group photo could not be removed:',removeError.message);
        }
        closeSheet();
        await loadSharedMaps();
        const refreshed=state.sharedMaps.find(item=>item.id===map.id);
        if(refreshed)await enterChat({id:refreshed.id,name:refreshed.name,icon:refreshed.icon||'📍',group:true});
      },'ss-action primary'));
    }else content.append(el('p','',state.language==='nl'?'Alleen de eigenaar kan de naam of het icoon wijzigen.':'Only the owner can edit the name or icon.'));
    content.append(action(state.language==='nl'?'Verwijder voor mezelf':'Remove for me',async()=>{
      await hideMap(map.id,true);closeSheet();closeChat();
    }));
    if(owner)content.append(action(state.language==='nl'?'Verwijder voor iedereen':'Delete for everyone',()=>{closeSheet();confirmMapDeletion(map);},'ss-action'));
  }
  function persistFriends() {
    try {
      localStorage.setItem(scopedKey('spotsave-friends'),JSON.stringify(state.friends));
      renderFriends();
    } catch (error) {
      toast(`Could not save this local contact: ${error.message}`,true);
    }
  }
  function addFriend(event) {
    event.preventDefault();
    const input=$('#friend-name'),name=input.value.trim();
    if(!name)return;
    if(state.friends.some(friend=>friend.name.toLowerCase()===name.toLowerCase())){
      toast(state.language==='nl'?'Deze persoon staat al in je lijst.':'This person is already on your list.',true);
      return;
    }
    const id=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
    state.friends.unshift({id,name,createdAt:Date.now()});
    persistFriends();
    input.value='';
    toast(state.language==='nl'?'Persoon toegevoegd. Deel een uitnodiging om samen te beginnen.':'Person added. Share an invite to get started together.');
  }
  function shareWithFriend(friend,place=null) {
    if(!friend)return;
    const url=place?placeShareUrl(place):window.location.href.split('#')[0];
    const text=place
      ?`${state.profile.name} shared ${place.name} with you on SpotSave:`
      :`${state.profile.name} invited you to explore places together on SpotSave:`;
    const shareUrl=`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
    const popup=window.open(shareUrl,'_blank','noopener,noreferrer');
    if(!popup)toast(state.language==='nl'?'Je browser heeft het deelvenster geblokkeerd. Kopieer de link uit de adresbalk.':'Your browser blocked the share window. Copy the link from the address bar.',true);
  }
  async function shareLink(title,text,url) {
    try {
      if(navigator.share){await navigator.share({title,text,url});return;}
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast('Link copied. Share it with your friends.');
    } catch(error) {
      if(error.name!=='AbortError')toast('Could not share the link. Copy the address from your browser instead.',true);
    }
  }
  function placeShareUrl(place) {
    return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(place.lat)}&mlon=${encodeURIComponent(place.lng)}#map=16/${encodeURIComponent(place.lat)}/${encodeURIComponent(place.lng)}`;
  }
  function sharePlace(place) {
    if(!place)return;
    const url=placeShareUrl(place);
    const text=`I found a place to remember: ${place.name}.`;
    const waUrl=`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
    window.open(waUrl,'_blank','noopener,noreferrer');
  }
  async function inviteFriend() {
    const invite=new URL(location.pathname,location.origin);
    if(state.socialProfile?.username)invite.searchParams.set('profile',state.socialProfile.username);
    await shareLink('SpotSave',msg('newFriend'),invite.href);
  }
  async function toggleFavorite(id) {
    const place=state.places.find(item=>item.id===id);if(!place)return;
    place.favorite=!place.favorite;
    try{await writeRecord(PLACE_STORE,'put',place);renderPlaces();toast(place.favorite?msg('text148'):msg('text149'));}
    catch(error){toast(`Could not update favorite: ${error.message}`,true);}
  }
  function openDetail(id) {
    const place=state.places.find(item=>item.id===id)||state.discover.find(item=>item.id===id)||state.events.find(item=>item.id===id);if(!place)return;
    if(state.detailMap){state.detailMap.remove();state.detailMap=null;}
    revokeImages($('#detail-content'));
    const isSaved=state.places.some(item=>item.id===id);
    const isEvent=Boolean(place.eventId);
    const photoUrl=place.photo?URL.createObjectURL(place.photo):safeExternalUrl(place.imageUrl);
    const photo=photoUrl?`<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(place.name)}" referrerpolicy="no-referrer">`:`<div class="image-fallback">${isEvent?'♪':'⌖'}</div>`;
    const directions=directionsUrl(place.lat,place.lng);
    const details=place.openingHours?`<div class="detail-note"><strong>Hours in map data:</strong> ${escapeHtml(place.openingHours)}<br><small>Not verified live. Check the place before you go.</small></div>`:'';
    const eventTime=isEvent?eventDateLabel({startsAt:place.eventStartsAt||place.startsAt,localDate:place.eventLocalDate||place.localDate,localTime:place.eventLocalTime||place.localTime,timezone:place.eventTimezone||place.timezone}):'';
    const eventDetails=isEvent?`<div class="detail-note"><strong>${state.language==='nl'?'Wanneer':'When'}:</strong> ${escapeHtml(eventTime)}${place.eventVenue||place.venue?`<br><strong>${state.language==='nl'?'Locatie':'Venue'}:</strong> ${escapeHtml(place.eventVenue||place.venue)}`:''}${place.category?`<br><strong>${state.language==='nl'?'Soort':'Type'}:</strong> ${escapeHtml(place.category)}`:''}</div>`:'';
    const websiteUrl=safeExternalUrl(place.website||place.url||place.eventUrl);
    const website=websiteUrl?`<a class="button button-secondary" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer">${isEvent?'Tickets ↗':'Official website ↗'}</a>`:!isEvent&&Number.isFinite(place.lat)&&Number.isFinite(place.lng)?`<a class="button button-secondary" href="${escapeHtml(placeSearchUrl(place))}" target="_blank" rel="noopener noreferrer">${state.language==='nl'?'Zoek online ↗':'Find online ↗'}</a>`:'';
    const mapLink=place.osmUrl?`<a class="button button-secondary" href="${escapeHtml(place.osmUrl)}" target="_blank" rel="noopener noreferrer">OpenStreetMap ↗</a>`:'';
    const photoCredit=place.photoCreditUrl?`<a class="photo-credit" href="${escapeHtml(place.photoCreditUrl)}" target="_blank" rel="noopener noreferrer">Photo source</a>`:'';
    $('#detail-content').innerHTML=`<div class="detail-photo">${photo}${photoCredit}</div><div class="detail-body"><span class="eyebrow">${escapeHtml(place.category||'PLACE')}</span><h2 id="detail-title">${escapeHtml(place.name)}</h2><div class="detail-address">${escapeHtml(place.address||`${Number(place.lat).toFixed(5)}, ${Number(place.lng).toFixed(5)}`)}</div>${details}${eventDetails}${place.note?`<div class="detail-note">${escapeHtml(place.note)}</div>`:''}<div class="detail-meta"><span>${isSaved?`Saved ${timeLabel(place.createdAt)}`:isEvent?'Ticketmaster event':'OpenStreetMap place'}</span><span>${Number(place.lat).toFixed(5)}, ${Number(place.lng).toFixed(5)}</span></div><div id="detail-map" class="detail-map"></div><div class="detail-actions">${isSaved?`<button class="button button-secondary" id="edit-place">Edit details</button><button class="button button-secondary" id="detail-favorite">♡ Favorite</button><button class="button button-secondary" id="replace-photo">${place.photo?'Replace photo':'Add a photo'}</button>${place.photo?'<button class="button button-danger-outline" id="remove-photo">Remove photo</button>':''}<button class="button button-danger-outline" id="delete-place">Delete place</button>`:`<button class="button button-primary" id="save-discovered">${isEvent?'Save event':'Save this place'} →</button>`}<button class="button button-secondary" id="share-detail-place">Share place ↗</button>${website}${mapLink}<a class="button button-secondary" href="${directions}" target="_blank" rel="noopener noreferrer">Directions ↗</a></div></div>`;
    $('#detail-modal').classList.remove('hidden');
    $('#share-detail-place').textContent='WhatsApp ↗';
    $('#share-detail-place').before(sendSpotButton(place));
    if(window.L)window.setTimeout(()=>{
      state.detailMap=L.map('detail-map',{zoomControl:false,scrollWheelZoom:false,dragging:false,attributionControl:true}).setView([place.lat,place.lng],15);
      addBaseMap(state.detailMap);
      L.marker([place.lat,place.lng],{icon:markerIcon(isSaved?'saved':isEvent?'event':'selected')}).addTo(state.detailMap);
    },40);
    if(isSaved){
      $('#share-detail-place').addEventListener('click',()=>sharePlace(place));
      $('#edit-place').addEventListener('click',()=>editPlace(place.id));
      $('#detail-favorite').textContent=place.favorite?msg('text111'):msg('text110');
      $('#detail-favorite').addEventListener('click',()=>{$('#detail-modal').classList.add('hidden');toggleFavorite(place.id);});
      $('#replace-photo').addEventListener('click',()=>{
        state.selected={lat:place.lat,lng:place.lng,name:place.name,address:place.address,source:place.source};
        state.replacingId=place.id;$('#detail-modal').classList.add('hidden');openCamera();
      });
      if(place.photo)$('#remove-photo').addEventListener('click',()=>confirmRemovePhoto(place.id));
      $('#delete-place').addEventListener('click',()=>confirmDelete(place.id));
    }else{
      $('#share-detail-place').addEventListener('click',()=>sharePlace(place));
      $('#save-discovered').addEventListener('click',()=>{$('#detail-modal').classList.add('hidden');saveDiscoveredPlace(place);});
    }
  }
  function editPlace(id) {
    const place=state.places.find(item=>item.id===id);if(!place)return;
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${msg('text116')}</h2><p class="form-intro">${msg('text117')}</p><form id="edit-form"><div class="form-field"><label for="edit-name">${msg('text118')}</label><input id="edit-name" name="name" maxlength="100" required value="${escapeHtml(place.name)}"></div><div class="form-field"><label for="edit-category">${msg('text119')}</label><select id="edit-category" name="category">${['Food & drink','Nature','Culture','Stay','Shopping','Other'].map(cat=>`<option${place.category===cat?' selected':''}>${cat}</option>`).join('')}</select></div><div class="form-field"><label for="edit-note">${msg('text120')}</label><textarea id="edit-note" name="note" maxlength="1000" placeholder="${msg('text93')}">${escapeHtml(place.note||'')}</textarea></div><div class="form-actions"><button type="button" class="button button-secondary" data-close="generic-modal">${msg('text97')}</button><button type="submit" class="button button-primary">${msg('text121')}</button></div></form>`;
    $('#detail-modal').classList.add('hidden');$('#generic-modal').classList.remove('hidden');
    $('#edit-form').addEventListener('submit',async event=>{
      event.preventDefault();const data=new FormData(event.currentTarget);
      place.name=String(data.get('name')).trim();place.category=String(data.get('category'));place.note=String(data.get('note')).trim();
      try{await writeRecord(PLACE_STORE,'put',place);$('#generic-modal').classList.add('hidden');renderPlaces();renderMapMarkers();toast(msg('text152'));openDetail(id);}
      catch(error){toast(`Could not update this place: ${error.message}`,true);}
    });
  }
  function confirmDelete(id) {
    const place=state.places.find(item=>item.id===id);if(!place)return;
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${msg('text122')}</h2><p class="form-intro">“${escapeHtml(place.name)}” and its saved photo will be permanently deleted from this browser.</p><div class="form-actions"><button class="button button-secondary" data-close="generic-modal">${msg('text123')}</button><button class="button button-danger-outline" id="confirm-delete">${msg('text113')}</button></div>`;
    $('#detail-modal').classList.add('hidden');$('#generic-modal').classList.remove('hidden');
    $('#confirm-delete').addEventListener('click',async()=>{
      try{
        library.selected.delete(id);
        for(const c of library.collections.filter(c=>c.ids.includes(id))){c.ids=c.ids.filter(x=>x!==id);await writeRecord('collections','put',c);}
        await request(PLACE_STORE,'readwrite',store=>store.delete(id));state.places=state.places.filter(item=>item.id!==id);
        state.outings.forEach(outing=>{outing.placeIds=outing.placeIds.filter(placeId=>placeId!==id);});
        await Promise.all(state.outings.map(outing=>writeRecord(OUTING_STORE,'put',outing)));
        $('#generic-modal').classList.add('hidden');renderPlaces();renderOutings();renderMapMarkers();toast('Place and photo deleted.');
      }catch(error){toast(`Could not delete this place: ${error.message}`,true);}
    });
  }
  function confirmRemovePhoto(id) {
    const place=state.places.find(item=>item.id===id);if(!place?.photo)return;
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${msg('text124')}</h2><p class="form-intro">The photo will be deleted from this browser. “${escapeHtml(place.name)}” and its location details will stay saved.</p><div class="form-actions"><button class="button button-secondary" data-close="generic-modal">${msg('text125')}</button><button class="button button-danger-outline" id="confirm-remove-photo">${msg('text112')}</button></div>`;
    $('#detail-modal').classList.add('hidden');$('#generic-modal').classList.remove('hidden');
    $('#confirm-remove-photo').addEventListener('click',async()=>{
      try{
        place.photo=null;delete place.photoUpdatedAt;
        await writeRecord(PLACE_STORE,'put',place);
        $('#generic-modal').classList.add('hidden');renderPlaces();toast('Photo removed; the place is still saved.');openDetail(id);
      }catch(error){toast(`Could not remove the photo: ${error.message}`,true);}
    });
  }
  const safeExternalUrl=value=>{
    if(!value)return'';
    try{const url=new URL(/^https?:\/\//i.test(value)?value:`https://${value}`);return['http:','https:'].includes(url.protocol)?url.href:'';}
    catch(_error){return'';}
  };
  function nominatimAreaId(result) {
    if(result?.osm_type!=='relation'||(result.category||result.class)!=='boundary'||result.type!=='administrative')return null;
    const relationId=Number(result.osm_id),areaId=relationId+3600000000;
    return Number.isSafeInteger(relationId)&&relationId>0&&Number.isSafeInteger(areaId)?areaId:null;
  }
  function nominatimName(result) {
    return (result.name||result.display_name?.split(',')[0]||'').trim().toLocaleLowerCase();
  }
  function sortNominatimResults(results,query) {
    const term=query.trim().toLocaleLowerCase();
    const exact=results.filter(result=>nominatimName(result)===term);
    if(exact.length<2)return results;
    const urbanTypes=['city','town','village','hamlet'];
    const rank=result=>{
      const isUrban=urbanTypes.includes(result.addresstype)||urbanTypes.includes(result.type);
      if(isUrban&&nominatimAreaId(result))return 0;
      if(isUrban)return 1;
      if(nominatimAreaId(result))return 2;
      return 3;
    };
    const ordered=[...exact].sort((a,b)=>rank(a)-rank(b));
    let exactIndex=0;
    return results.map(result=>nominatimName(result)===term?ordered[exactIndex++]:result);
  }
  async function geocodeDiscoverArea(term,signal) {
    let nominatimError=null;
    try {
      const url=new URL('https://nominatim.openstreetmap.org/search');
      url.search=new URLSearchParams({q:term,format:'jsonv2',addressdetails:'1',limit:'5'});
      const response=await fetch(url,{headers:{Accept:'application/json','Accept-Language':navigator.language||'en'},signal});
      if(!response.ok)throw new Error(`Nominatim returned ${response.status}.`);
      const results=await response.json();
      if(!Array.isArray(results)||!results.length)throw new Error('Nominatim found no matching place.');
      const match=sortNominatimResults(results,term).find(result=>nominatimName(result)===term.toLocaleLowerCase())||results[0];
      return {...match,geocoder:'Nominatim'};
    } catch(error) {
      if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
      nominatimError=error;
      console.info('Nominatim unavailable; trying Photon place search:',error.message);
    }
    const url=new URL('https://photon.komoot.io/api/');
    url.search=new URLSearchParams({q:term,lang:(navigator.language||'en').split('-')[0],limit:'5'});
    const response=await fetch(url,{headers:{Accept:'application/json'},signal});
    if(!response.ok)throw new Error(`Place search services are unavailable (Nominatim: ${nominatimError.message}; Photon: ${response.status}).`);
    const data=await response.json();
    const results=(Array.isArray(data.features)?data.features:[]).flatMap(feature=>{
      const properties=feature.properties||{},coordinates=feature.geometry?.coordinates||[];
      const lng=Number(coordinates[0]),lat=Number(coordinates[1]),isRelation=properties.osm_type==='R';
      if(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lng)||lng < -180||lng>180||!properties.name)return[];
      const boundaryRelation=isRelation&&Boolean(properties.extra?.admin_level);
      const address=[properties.name,properties.locality,properties.city,properties.state,properties.country].filter((value,index,all)=>value&&all.indexOf(value)===index).join(', ');
      return[{
        name:properties.name,display_name:address,lat:String(lat),lon:String(lng),
        osm_type:isRelation?'relation':properties.osm_type==='W'?'way':'node',
        osm_id:properties.osm_id,category:boundaryRelation?'boundary':properties.osm_key||'place',
        class:boundaryRelation?'boundary':properties.osm_key||'place',
        type:boundaryRelation?'administrative':properties.type||properties.osm_value||'place',
        addresstype:properties.osm_value||properties.type||'place',
        address:{city:properties.city||properties.locality||'',state:properties.state||'',country:properties.country||''},
        geocoder:'Photon'
      }];
    });
    if(!results.length)throw new Error(nominatimError?.message||'No matching place was found.');
    return sortNominatimResults(results,term).find(result=>nominatimName(result)===term.toLocaleLowerCase())||results[0];
  }
  function featureKind(tags) {
    const amenity=tags.amenity||'',leisure=tags.leisure||'',tourism=tags.tourism||'',natural=tags.natural||'';
    const foodShops=['bakery','beverages','butcher','cheese','chocolate','coffee','confectionery','deli','farm','greengrocer','seafood','tea'];
    if(['restaurant','cafe','fast_food','food_court','ice_cream','bakery','food_stand'].includes(amenity)||foodShops.includes(tags.shop))return'food';
    if(tags.shop)return'shopping';
    if(['bar','pub','nightclub','biergarten'].includes(amenity))return'nightlife';
    if(['pitch','sports_centre','sports_hall','stadium','track','skate_park','fitness_centre','fitness_station','playground','swimming_pool','water_park','golf_course','miniature_golf','bowling_alley','ice_rink','climbing','escape_game','trampoline_park','amusement_arcade','dance'].includes(leisure)||tags.sport)return'sports';
    if(['park','garden','nature_reserve','dog_park','fishing','beach_resort','swimming_area','marina'].includes(leisure)||['beach','waterfall','peak','water','wood'].includes(natural)||['viewpoint','camp_site','picnic_site'].includes(tourism))return'nature';
    return'culture';
  }
  function featureLabel(tags) {
    const key=tags.leisure||tags.sport||tags.amenity||tags.tourism||tags.natural||tags.shop||'place';
    const labels={skate_park:'Skatepark',pitch:'Sports field',sports_centre:'Sports centre',fitness_station:'Outdoor gym',playground:'Playground',swimming_pool:'Swimming pool',water_park:'Water park',golf_course:'Golf course',miniature_golf:'Mini golf',bowling_alley:'Bowling',ice_rink:'Ice rink',climbing:'Climbing',escape_game:'Escape room',trampoline_park:'Trampoline park',amusement_arcade:'Arcade',dance:'Dance',beach:'Beach',viewpoint:'Viewpoint',picnic_site:'Picnic spot',nightclub:'Nightlife',fast_food:'Quick bite',ice_cream:'Ice cream',food_stand:'Food stand',arts_centre:'Arts centre'};
    return labels[key]||key.replaceAll('_',' ').replace(/\b\w/g,char=>char.toUpperCase());
  }
  function discoverQuery(radius,center,kind,areaId=null) {
    const base=areaId?'(area.searchArea)':`(around:${radius},${center.lat},${center.lng})`;
    const add=(selector,key,values)=>`${selector}${base}[${key}~"^(${values})$"]`;
    const named=(selector,key)=>`${selector}${base}[${key}]`;
    const pitches=add('nwr','leisure','pitch');
    const otherSports=[add('nwr','leisure','sports_centre|sports_hall|stadium|track|skate_park|fitness_centre|fitness_station|playground|swimming_pool|water_park|golf_course|miniature_golf|bowling_alley|ice_rink|climbing|escape_game|trampoline_park|amusement_arcade|dance'),named('nwr','sport')];
    const foodShops=add('nwr','shop','bakery|beverages|butcher|cheese|chocolate|coffee|confectionery|deli|farm|greengrocer|seafood|tea');
    const sets={
      sports:[pitches,...otherSports],
      food:[add('nwr','amenity','restaurant|cafe|fast_food|food_court|ice_cream|bakery|food_stand'),foodShops],
      nightlife:[add('nwr','amenity','bar|pub|nightclub|biergarten')],
      nature:[add('nwr','leisure','park|garden|nature_reserve|dog_park|fishing|swimming_area'),add('nwr','natural','beach|waterfall|peak|water|wood'),add('nwr','tourism','viewpoint|camp_site|picnic_site')],
      culture:[add('nwr','amenity','arts_centre|cinema|theatre|museum|library|community_centre|planetarium|events_venue|music_venue|conference_centre'),add('nwr','tourism','attraction|gallery|artwork|zoo|aquarium|theme_park')],
      shopping:[named('nwr','shop')],
      all:[]
    };
    const header=`[out:json][timeout:20];${areaId?`area(${areaId})->.searchArea;`:''}`;
    if(kind==='all') {
      const otherKeys=Object.keys(sets).filter(key=>!['all','sports','food'].includes(key));
      const otherClauses=[...otherSports,...otherKeys.flatMap(key=>sets[key])];
      return`${header}(${pitches};);out center tags 500;(${sets.food.join(';')};);out center tags 600;(${otherClauses.join(';')};);out center tags 500;`;
    }
    const clauses=sets[kind]||sets.all;
    const limit=kind==='food'?700:kind==='sports'?600:500;
    return`${header}(${clauses.join(';')};);out center tags ${limit};`;
  }
  async function fetchOverpass(query,signal) {
    const endpoints=['https://overpass.openstreetmap.fr/api/interpreter','https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
    const preferred=Math.min(state.overpassEndpointIndex,endpoints.length-1);
    const ordered=[...endpoints.slice(preferred),...endpoints.slice(0,preferred)];
    let lastError;
    for(const endpoint of ordered) {
      if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
      const requestController=new AbortController();
      const abort=()=>requestController.abort();
      signal.addEventListener('abort',abort,{once:true});
      const timeout=window.setTimeout(()=>requestController.abort(),endpoint===endpoints[0]?6500:4500);
      try{
        const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:new URLSearchParams({data:query}),signal:requestController.signal});
        if(!response.ok)throw new Error(`Nearby places service returned ${response.status}.`);
        const data=await response.json();
        if(!Array.isArray(data.elements))throw new Error('Nearby places service returned invalid map data.');
        state.overpassEndpointIndex=endpoints.indexOf(endpoint);
        return data;
      }catch(error){
        if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
        lastError=error.name==='AbortError'?new Error('Nearby places search timed out.'):error;
        console.info(`Nearby places endpoint failed (${new URL(endpoint).hostname}):`,lastError.message);
      }finally{window.clearTimeout(timeout);signal.removeEventListener('abort',abort);}
    }
    throw new Error(lastError?`${lastError.message} All nearby map-data services are temporarily unavailable.`:'Nearby map data is temporarily unavailable.');
  }
  async function addWikipediaPhotos(places,signal) {
    const commons=places.filter(place=>place.commons&&!place.imageUrl).slice(0,20);
    if(commons.length) {
      try{
        const titles=commons.map(place=>`File:${place.commons.replace(/^File:/i,'')}`).join('|');
        const url=new URL('https://commons.wikimedia.org/w/api.php');
        url.search=new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'url',iiurlwidth:'720',titles,origin:'*'});
        const response=await fetch(url,{signal});
        if(response.ok){
          const data=await response.json();
          const byTitle=new Map(Object.values(data.query?.pages||{}).map(page=>[page.title.toLowerCase(),safeExternalUrl(page.imageinfo?.[0]?.thumburl||page.imageinfo?.[0]?.url)]));
          commons.forEach(place=>{place.imageUrl=byTitle.get(`file:${place.commons.replace(/^File:/i,'')}`.toLowerCase())||'';place.imageCreditUrl=`https://commons.wikimedia.org/wiki/${encodeURIComponent(`File:${place.commons.replace(/^File:/i,'')}`).replaceAll('%3A',':')}`;});
        }
      }catch(error){if(error.name==='AbortError')return;console.info('Wikimedia photo lookup is unavailable:',error.message);}
    }
    const groups=new Map();
    places.filter(place=>place.wikipedia&&!place.imageUrl).slice(0,20).forEach(place=>{
      const [language,title]=place.wikipedia.split(':',2);
      if(!language||!title||!/^[a-z-]+$/i.test(language))return;
      if(!groups.has(language))groups.set(language,[]);
      if(groups.get(language).length<10)groups.get(language).push({place,title});
    });
    for(const [language,entries] of groups) {
      if(signal.aborted)return;
      try{
        const url=new URL(`https://${language}.wikipedia.org/w/api.php`);
        url.search=new URLSearchParams({action:'query',format:'json',prop:'pageimages',piprop:'thumbnail',pithumbsize:'720',titles:entries.map(entry=>entry.title.replaceAll('_',' ')).join('|'),origin:'*'});
        const response=await fetch(url,{signal});if(!response.ok)continue;
        const data=await response.json();
        const pages=Object.values(data.query?.pages||{});
        entries.forEach(entry=>{
          const page=pages.find(candidate=>candidate.title.toLowerCase().replaceAll(' ','_')===entry.title.toLowerCase());
          const image=safeExternalUrl(page?.thumbnail?.source);
          if(image){entry.place.imageUrl=image;entry.place.imageCreditUrl=`https://${language}.wikipedia.org/wiki/${encodeURIComponent(entry.title).replaceAll('%20','_')}`;}
        });
      }catch(error){if(error.name==='AbortError')return;console.info('Wikipedia photo lookup is unavailable:',error.message);}
    }
    const wikidataPlaces=places.filter(place=>place.wikidata&&!place.imageUrl&&/^Q\d+$/i.test(place.wikidata)).slice(0,50);
    if(wikidataPlaces.length&&!signal.aborted) {
      try{
        const url=new URL('https://www.wikidata.org/w/api.php');
        url.search=new URLSearchParams({action:'wbgetentities',format:'json',props:'claims',ids:[...new Set(wikidataPlaces.map(place=>place.wikidata))].join('|'),origin:'*'});
        const response=await fetch(url,{signal});
        if(!response.ok)throw new Error(`Wikidata photo lookup returned ${response.status}.`);
        const data=await response.json();
        wikidataPlaces.forEach(place=>{
          const file=data.entities?.[place.wikidata]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
          if(typeof file!=='string'||!file)return;
          place.imageUrl=`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=720`;
          place.imageCreditUrl=`https://commons.wikimedia.org/wiki/${encodeURIComponent(`File:${file}`).replaceAll('%3A',':')}`;
        });
      }catch(error){if(error.name==='AbortError')return;console.info('Wikidata photo lookup is unavailable:',error.message);}
    }
  }
  function parseDiscoverElements(data) {
    const seen=new Set();
    return(data.elements||[]).map(item=>{
      const tags=item.tags||{},lat=item.lat??item.center?.lat,lng=item.lon??item.center?.lon;
      if(!Number.isFinite(lat)||!Number.isFinite(lng))return null;
      const feature=featureLabel(tags),listedName=tags.name||tags['name:en']||tags.brand||'',name=listedName||((tags.sport||tags.leisure||tags.natural||tags.tourism||tags.amenity||tags.shop)?`Unnamed ${feature.toLowerCase()}`:'');
      if(!name)return null;
      const address=[tags['addr:housenumber'],tags['addr:street'],tags['addr:city']].filter(Boolean).join(' ');
      const id=`osm-${item.type}-${item.id}`;
      if(seen.has(id))return null;
      seen.add(id);
      return{
        id,name,lat,lng,address,category:feature,kind:featureKind(tags),isNamed:Boolean(listedName),
        description:tags.description||(!listedName?'Unnamed map listing; its category and location come from OpenStreetMap.':''),openingHours:tags.opening_hours||'',website:safeExternalUrl(tags.website||tags['contact:website']||tags.url||tags['contact:url']),
        phone:tags.phone||tags['contact:phone']||'',cuisine:tags.cuisine||'',sport:tags.sport||'',
        fee:tags.fee||'',access:tags.access||'',surface:tags.surface||'',wheelchair:tags.wheelchair||'',
        osmUrl:`https://www.openstreetmap.org/${item.type}/${item.id}`,wikipedia:tags.wikipedia||'',wikidata:tags.wikidata||'',commons:tags.wikimedia_commons||'',
        imageUrl:safeExternalUrl(tags.image),imageCreditUrl:'',source:'OpenStreetMap',lastEdited:tags['check_date']||item.timestamp||''
      };
    }).filter(Boolean);
  }
  async function fetchNominatimPlaces(center,radius,signal) {
    const sportsTypes=['pitch','sports_centre','sports_hall','stadium','track','skate_park','fitness_centre','fitness_station','swimming_pool'];
    const searches=[
      {term:'cafe',key:'amenity',types:['cafe']},
      {term:'restaurant',key:'amenity',types:['restaurant','fast_food']},
      {term:'sportpark',key:'leisure',types:sportsTypes},
      {term:'sports centre',key:'leisure',types:sportsTypes},
      {term:'tennis',key:'leisure',types:sportsTypes},
      {term:'skatepark',key:'leisure',types:['pitch','skate_park']},
      {term:'playground',key:'leisure',types:['playground']}
    ];
    const latitudeDelta=radius/111320;
    const longitudeDelta=radius/(111320*Math.max(0.1,Math.cos(center.lat*Math.PI/180)));
    const viewbox=[center.lng-longitudeDelta,center.lat+latitudeDelta,center.lng+longitudeDelta,center.lat-latitudeDelta].join(',');
    const places=new Map(),errors=[];
    for(const search of searches) {
      if(places.size>=12||errors.length>=2)break;
      if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
      const delay=1100-(Date.now()-state.nominatimLastRequestAt);
      if(delay>0)await new Promise(resolve=>window.setTimeout(resolve,delay));
      if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
      const url=new URL('https://nominatim.openstreetmap.org/search');
      url.search=new URLSearchParams({format:'jsonv2',q:search.term,viewbox,bounded:'1',limit:'30',extratags:'1',addressdetails:'1'});
      const requestController=new AbortController();
      const abort=()=>requestController.abort();
      signal.addEventListener('abort',abort,{once:true});
      const timeout=window.setTimeout(()=>requestController.abort(),4500);
      state.nominatimLastRequestAt=Date.now();
      try {
        const response=await fetch(url,{headers:{Accept:'application/json'},signal:requestController.signal});
        if(!response.ok)throw new Error(`OpenStreetMap place search returned ${response.status}.`);
        const data=await response.json();
        if(!Array.isArray(data))throw new Error('OpenStreetMap place search returned invalid results.');
        data.forEach(result=>{
          const type=String(result.type||'').toLowerCase();
          if(result.category!==search.key||!search.types.includes(type))return;
          const lat=Number(result.lat),lng=Number(result.lon);
          if(!Number.isFinite(lat)||!Number.isFinite(lng)||distance(center,{lat,lng})>radius/1000)return;
          const extras=result.extratags||{},tags={...extras,[search.key]:type};
          if(result.name)tags.name=result.name;
          const category=featureLabel(tags);
          const osmType=String(result.osm_type||'').toLowerCase();
          const osmId=result.osm_id;
          const id=osmType&&osmId?`osm-${osmType}-${osmId}`:`nominatim-${result.place_id}`;
          if(places.has(id))return;
          const address=result.address||{};
          const addressText=[
            [address.house_number,address.road].filter(Boolean).join(' '),
            address.neighbourhood||address.suburb,
            address.city||address.town||address.village,
            address.postcode
          ].filter(Boolean).join(', ');
          places.set(id,{
            id,name:result.name||`Unnamed ${category.toLowerCase()}`,lat,lng,address:addressText,
            category,kind:featureKind(tags),isNamed:Boolean(result.name),
            description:extras.description||'Mapped in OpenStreetMap.',
            openingHours:extras.opening_hours||'',
            website:safeExternalUrl(extras.website||extras['contact:website']||extras.url||extras['contact:url']),
            phone:extras.phone||extras['contact:phone']||'',
            cuisine:extras.cuisine||'',sport:extras.sport||'',
            fee:extras.fee||'',access:extras.access||'',surface:extras.surface||'',wheelchair:extras.wheelchair||'',
            osmUrl:osmType&&osmId?`https://www.openstreetmap.org/${osmType}/${osmId}`:'',
            wikipedia:extras.wikipedia||'',wikidata:extras.wikidata||'',commons:extras.wikimedia_commons||'',
            imageUrl:safeExternalUrl(extras.image),imageCreditUrl:'',source:'OpenStreetMap',lastEdited:extras.check_date||''
          });
        });
      } catch(error) {
        if(signal.aborted)throw new DOMException('Search cancelled.','AbortError');
        errors.push(error.message);
        console.info(`OpenStreetMap place search failed (${search.term}):`,error.message);
      } finally {
        window.clearTimeout(timeout);
        signal.removeEventListener('abort',abort);
      }
    }
    if(!places.size)throw new Error(errors.length
      ?`Nearby places could not be loaded from OpenStreetMap. ${errors[errors.length-1]}`
      :'OpenStreetMap place search found no sports fields, cafés or restaurants in this area.');
    return[...places.values()].sort((a,b)=>distance(center,a)-distance(center,b));
  }
  async function searchDiscoverArea(query) {
    const term=query.trim();
    const input=$('#spin-location-input');
    const status=$('#spin-location-status');
    if(term.length<2){input.focus();status.textContent=t('discover.spinAddressError');return;}
    if(state.spinLocationController)state.spinLocationController.abort();
    if(state.discoverController)state.discoverController.abort();
    if(state.photoController)state.photoController.abort();
    cancelDiscoverSpin();
    state.eventRequestId++;
    state.discover=[];state.events=[];state.discoverLoading=true;state.discoverError='';state.discoverScope='area';
    renderDiscover();renderEvents('Finding events around this place…');renderMapMarkers();
    const controller=new AbortController();state.spinLocationController=controller;
    updateSpinControls();
    status.textContent=`${t('discover.spinFinding')} ${term}…`;
    const delay=1100-(Date.now()-state.nominatimLastRequestAt);
    if(delay>0)await new Promise(resolve=>window.setTimeout(resolve,delay));
    if(controller.signal.aborted)return;
    state.nominatimLastRequestAt=Date.now();
    try{
      const match=await geocodeDiscoverArea(term,controller.signal);
      const lat=Number(match.lat),lng=Number(match.lon);
      if(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lng)||lng < -180||lng>180)throw new Error(t('discover.spinAddressError'));
      state.selected={lat,lng,name:match.name||match.display_name.split(',')[0],address:match.display_name,source:'search',discoverAreaId:nominatimAreaId(match),discoverSearchTerm:term};
      if(state.map)state.map.setView([lat,lng],13);
      drawSelectedMarker();updateSelection();
      input.value=state.selected.name;
      state.spinOptions=[];state.spinSelectedId='';state.spinRotation=0;
      renderSpinResult(null);renderSpinWheel([]);
      await findDiscover();
    }catch(error){
      if(error.name==='AbortError')return;
      state.discoverLoading=false;
      state.discoverError=error.message||t('discover.spinAddressError');
      renderDiscover();renderMapMarkers();updateSpinControls();
      status.textContent=state.discoverError;
      console.warn('Discovery area search failed:',error.message);
    }finally{if(state.spinLocationController===controller){state.spinLocationController=null;updateSpinControls();}}
  }
  function discoverIcon(place) {
    return place.eventId?'♪':place.kind==='sports'?'⚽':place.kind==='food'?'⌂':place.kind==='nature'?'✳':place.kind==='nightlife'?'✦':place.kind==='shopping'?'◇':'⌖';
  }
  function updateSpinLocationStatus() {
    const status=$('#spin-location-status');
    if(!status)return;
    const selected=state.selected&&(state.selected.source==='map'||state.selected.source==='search')?state.selected:null;
    const withinArea=state.discoverScope==='area'&&Boolean(selected?.discoverAreaId);
    status.textContent=selected?`${t(withinArea?'discover.spinLocationWithin':'discover.spinLocationSelected')} ${selected.name}`:state.currentPosition?t('discover.spinLocationNearby'):t('discover.spinLocationUnknown');
  }
  let spinAnimation=null;
  function cancelDiscoverSpin() {
    spinAnimation?.cancel();spinAnimation=null;
    state.spinRoundId++;state.spinBusy=false;state.spinOptions=[];state.spinSelectedId='';state.spinRotation=0;
    const wheel=$('#activity-wheel');
    if(wheel){wheel.style.willChange='';wheel.style.transition='none';wheel.style.transform='rotate(0deg)';}
    renderSpinResult(null);renderSpinWheel([]);
    updateSpinControls();
  }
  function renderSpinWheel(places=state.spinOptions) {
    const wheel=$('#activity-wheel'),labels=$('#activity-wheel-labels');
    if(!wheel||!labels)return;
    const palettes={
      navy:['#d7e2f2','#a3b4d2','#e1e9f4','#b9c9e0','#8da4c5','#c6d3e6','#9aafcf','#dfe7f2'],
      blue:['#b1c9df','#e3edf3','#a8cec9','#e4ded2','#acc1da','#d2e0eb','#a3c4c0','#e4e9ef'],
      sage:['#d7eee6','#a8cfbf','#c5e1d4','#e5f2eb','#9fc6b2','#c0ddcd','#abd2be','#d5e9df'],
      violet:['#e4dcf0','#c1aedb','#d9ccea','#eee9f5','#baa4d6','#d2c3e6','#c8b7e0','#e0d8ed'],
      sunset:['#f5ddd5','#d9a89a','#f0c9bd','#fae9e3','#d69b8a','#edc0b3','#e5b4a5','#f4d8cf']
    };
    const palette=state.appStyle==='jubon'
      ?document.body.dataset.mode==='light'
        ?['#e1cf9f','#b8c5a9','#d2b88a','#a8b7a0','#e9dcb6','#bbc7b2','#d8c28e','#97a992']
        :['#d7b875','#9eae8d','#c5ad72','#9aab8f','#e1ca91','#aab79c','#c7a86c','#91a184']
      :palettes[state.appStyle]||palettes.navy;
    labels.replaceChildren();
    if(!places.length){
      wheel.style.background='';
      wheel.style.transform='rotate(0deg)';
      wheel.setAttribute('aria-label',t('discover.spinLocationUnknown'));
      return;
    }
    const segment=360/places.length;
    wheel.style.background=`conic-gradient(${places.map((_place,index)=>`${palette[index%palette.length]} ${index*segment}deg ${(index+1)*segment}deg`).join(',')})`;
    wheel.style.transform=`rotate(${state.spinRotation}deg)`;
    wheel.setAttribute('aria-label',places.map(place=>place.name).join(', '));
    places.forEach((place,index)=>{
      const label=document.createElement('span');
      const angle=(index+.5)*segment;
      label.className='wheel-place-label';
      label.title=place.name;
      label.style.transform=`translate(-50%, -50%) rotate(${angle}deg) translateY(var(--spin-radius)) rotate(${-angle}deg)`;
      label.innerHTML=`<small aria-hidden="true">${discoverIcon(place)}</small>${escapeHtml(place.name.length>21?`${place.name.slice(0,19)}…`:place.name)}`;
      labels.append(label);
    });
  }
  function renderSpinResult(place) {
    const result=$('#spin-result');
    if(!result)return;
    if(!place){result.replaceChildren();result.classList.add('hidden');return;}
    const km=state.discoverCenter?distance(state.discoverCenter,place).toFixed(1):'';
    const photo=place.imageUrl
      ?`<img src="${escapeHtml(place.imageUrl)}" alt="${escapeHtml(place.name)}" referrerpolicy="no-referrer">`
      :`<span class="spin-result-placeholder" aria-hidden="true">${discoverIcon(place)}</span>`;
    const isEvent=Boolean(place.eventId);
    const website=safeExternalUrl(place.website||place.url);
    const hours=place.openingHours
      ?`${state.language==='nl'?'Openingstijden':'Opening hours'}: ${place.openingHours} · ${state.language==='nl'?'vermeld in kaartdata, niet live gecontroleerd':'listed in map data, not verified live'}`
      :isEvent?eventDateLabel(place):(state.language==='nl'?'Openingstijden niet vermeld':'Opening hours not listed');
    const venue=isEvent&&place.venue?`<br>${escapeHtml(place.venue)}`:'';
    const credit=place.imageCreditUrl?`<a class="spin-result-credit" href="${escapeHtml(place.imageCreditUrl)}" target="_blank" rel="noopener noreferrer">${t('discover.spinPhotoCredit')} ↗</a>`:'';
    result.classList.remove('hidden');
    result.innerHTML=`<div class="spin-result-photo">${photo}</div><div class="spin-result-copy"><span class="eyebrow">${t('discover.spinWinner')}</span><h4>${escapeHtml(place.name)}</h4><p>${escapeHtml(place.category||'Event')}${km?` · ${km} km`:''}${place.address?`<br>${escapeHtml(place.address)}`:''}${venue}</p><p class="spin-result-hours">${escapeHtml(hours)}</p><div class="spin-result-links"><a class="button button-secondary" href="${directionsUrl(place.lat,place.lng)}" target="_blank" rel="noopener noreferrer">${state.language==='nl'?'Route in Google Maps ↗':'Route in Google Maps ↗'}</a><button class="button button-secondary" type="button" data-spin-map="${escapeHtml(place.id)}">${t('discover.spinMap')}</button><button class="button button-secondary" type="button" data-spin-details="${escapeHtml(place.id)}">${state.language==='nl'?'Details':'Details'}</button><button class="button button-primary" type="button" data-spin-save="${escapeHtml(place.id)}">${t('discover.spinSave')}</button>${website?`<a class="button button-secondary" href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer">${isEvent?'Tickets':'Website'} ↗</a>`:''}</div>${credit}</div>`;
    $('.spin-result-links',result).prepend(sendSpotButton(place));
    const image=$('img',result);
    if(image)image.addEventListener('error',()=>{image.replaceWith(Object.assign(document.createElement('span'),{className:'spin-result-placeholder',textContent:discoverIcon(place)}));},{once:true});
  }
  function getSpinCandidates() {
    const places=state.discover.filter(passesFilters).filter(place=>state.discoverKind==='all'||place.kind===state.discoverKind);
    const events=state.discoverScope==='area'||state.discoverKind!=='all'?[]:state.events;
    return [...places,...events];
  }
  function findSpinCandidate(id) {
    return getSpinCandidates().find(place=>String(place.id)===String(id));
  }
  function updateSpinControls() {
    const button=$('#spin-discover-button'),count=$('#spin-candidate-count');
    if(!button||!count)return;
    const candidates=getSpinCandidates();
    button.disabled=state.spinBusy||state.discoverLoading||Boolean(state.spinLocationController);
    button.setAttribute('aria-label',t(state.spinSelectedId?'discover.spinAgain':'discover.spinButton'));
    const label=$('span:last-child',button);
    if(label)label.textContent=t(state.spinSelectedId?'discover.spinAgain':'discover.spinButton');
    const areaName=state.discoverScope==='area'&&state.selected?.discoverAreaId?state.selected.name:'';
    count.textContent=candidates.length
      ?`${candidates.length} ${areaName?`${t('discover.spinCandidateCountArea')} ${areaName}`:t('discover.spinCandidateCount')}`
      :state.discoverLoading?t('discover.spinFinding')
        :state.discover.length?t('discover.spinFilterEmpty')
          :state.discoverError?t('discover.spinEmpty')
            :t('discover.spinLocationUnknown');
  }
  async function spinForDiscover() {
    if(state.spinBusy)return;
    if(!state.discover.length&&!state.discoverLoading){
      if(!state.selected&&!state.currentPosition){
        $('#spin-location-input').focus();
        $('#spin-location-status').textContent=t('discover.spinLocationUnknown');
        return;
      }
      await findDiscover(true);
    }
    if(state.spinBusy)return;
    const available=getSpinCandidates();
    if(!available.length){
      $('#spin-candidate-count').textContent=state.discoverLoading?t('discover.spinFinding'):state.discover.length?t('discover.spinFilterEmpty'):t('discover.spinEmpty');
      return;
    }
    const center=state.discoverCenter||state.currentPosition;
    const nearby=available.slice().sort((a,b)=>center?distance(center,a)-distance(center,b):0).slice(0,60);
    for(let index=nearby.length-1;index>0;index--){
      const swap=Math.floor(Math.random()*(index+1));
      [nearby[index],nearby[swap]]=[nearby[swap],nearby[index]];
    }
    state.spinOptions=nearby.slice(0,Math.min(8,nearby.length));
    state.spinSelectedId='';
    const spinRoundId=++state.spinRoundId;
    renderSpinWheel();
    renderSpinResult(null);
    const winnerIndex=Math.floor(Math.random()*state.spinOptions.length);
    const winner=state.spinOptions[winnerIndex];
    const segment=360/state.spinOptions.length;
    const targetAngle=(360-((winnerIndex+.5)*segment)%360)%360;
    const targetRotation=(Math.ceil(state.spinRotation/360)+8)*360+targetAngle;
    const wheel=$('#activity-wheel'),button=$('#spin-discover-button');
    state.spinBusy=true;
    button.disabled=true;
    updateSpinControls();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration=3200;
    const start=state.spinRotation,end=targetRotation;
    const bounds=wheel.getBoundingClientRect();
    if(bounds.top<65||bounds.bottom>innerHeight-90){
      wheel.parentElement.scrollIntoView({block:'center',behavior:'instant'});
    }
    wheel.style.transition='none';
    wheel.style.willChange='transform';
    const frames=[{transform:'rotate('+start+'deg)'}];
    frames.push({transform:'rotate('+end+'deg)'});
    const motion=wheel.animate(frames,{duration,easing:'cubic-bezier(.12,.53,.2,1)',fill:'forwards'});
    spinAnimation=motion;
    try{await motion.finished;}
    catch{return;}
    if(spinRoundId!==state.spinRoundId)return;
    state.spinRotation=targetAngle;
    wheel.style.transform='rotate('+targetAngle+'deg)';
    motion.cancel();
    spinAnimation=null;
    wheel.style.willChange='';
    state.spinBusy=false;
    state.spinSelectedId=winner.id;
    renderSpinWheel();
    renderSpinResult(winner);
    updateSpinControls();
    if(matchMedia('(max-width:600px)').matches&&state.page==='discover'){
      $('#spin-result').scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
    }
  }
  function eventSearchLinks(center) {
    const query=`events near ${center.lat.toFixed(4)}, ${center.lng.toFixed(4)} today`;
    const google=`https://www.google.com/search?q=${encodeURIComponent(query)}`;
    const googleMaps=googleMapsNearbyUrl(center,'events and things to do');
    const ticketmaster=`https://www.google.com/search?q=${encodeURIComponent(`site:ticketmaster.com ${query}`)}`;
    const meetup=`https://www.google.com/search?q=${encodeURIComponent(`site:meetup.com ${query}`)}`;
    const eventbrite=`https://www.google.com/search?q=${encodeURIComponent(`site:eventbrite.com ${query}`)}`;
    $('#event-search-links').innerHTML=`<a class="event-search-link" href="${googleMaps}" target="_blank" rel="noopener noreferrer">${msg('text126')}</a><a class="event-search-link" href="${google}" target="_blank" rel="noopener noreferrer">${msg('text127')}</a><a class="event-search-link" href="${ticketmaster}" target="_blank" rel="noopener noreferrer">Ticketmaster ↗</a><a class="event-search-link" href="${meetup}" target="_blank" rel="noopener noreferrer">Meetup ↗</a><a class="event-search-link" href="${eventbrite}" target="_blank" rel="noopener noreferrer">Eventbrite ↗</a>`;
  }
  function placeSearchUrl(place) {
    const query=[place.name,place.address].filter(Boolean).join(' ').trim();
    return 'https://www.google.com/search?q='+encodeURIComponent(query);
  }
  function googleMapsNearbyUrl(center,query='things to do') {
    return`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query} near ${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`)}`;
  }
  function eventDateLabel(event) {
    if(event.localDate) {
      const date=new Date(`${event.localDate}T00:00:00Z`);
      const localDate=Number.isNaN(date.getTime())?event.localDate:new Intl.DateTimeFormat(state.language==='nl'?'nl-NL':'en-US',{dateStyle:'medium',timeZone:'UTC'}).format(date);
      return [localDate,event.localTime].filter(Boolean).join(' · ');
    }
    if(event.startsAt) {
      const date=new Date(event.startsAt);
      if(!Number.isNaN(date.getTime())) {
        const options={dateStyle:'medium',timeStyle:'short'};
        if(event.timezone)options.timeZone=event.timezone;
        try{return new Intl.DateTimeFormat(state.language==='nl'?'nl-NL':'en-US',options).format(date);}
        catch(error){console.info('Event time zone is unavailable:',error.message);return new Intl.DateTimeFormat(state.language==='nl'?'nl-NL':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(date);}
      }
    }
    return [event.localDate,event.localTime].filter(Boolean).join(' · ')||(state.language==='nl'?'Datum nog niet bekend':'Date to be announced');
  }
  function localDateInZone(timestamp,timeZone) {
    try {
      const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(timestamp);
      const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
      return`${values.year}-${values.month}-${values.day}`;
    } catch(error) {
      const parts=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(timestamp);
      const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
      return`${values.year}-${values.month}-${values.day}`;
    }
  }
  function eventActivityState(event,now=Date.now()) {
    const startsAt=Date.parse(event.startsAt||'');
    const endsAt=Date.parse(event.endsAt||'');
    if(Number.isFinite(startsAt)&&Number.isFinite(endsAt)&&startsAt<=now&&endsAt>=now)return'live';
    if(Number.isFinite(startsAt)&&startsAt>now&&startsAt<=now+6*60*60*1000)return'soon';
    if(event.localDate&&event.localDate===localDateInZone(now,event.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone)
      &&(!Number.isFinite(startsAt)||startsAt>now))return'today';
    return'';
  }
  function eventActivityLabel(status) {
    return status==='live'?t('discover.nowLive'):status==='soon'?t('discover.nowSoon'):status==='today'?t('discover.nowToday'):'';
  }
  function pruneExpiredEvents() {
    const now=Date.now();
    state.events=state.events.filter(event=>{
      const end=Date.parse(event.endsAt||'');
      if(Number.isFinite(end))return end>=now;
      const start=Date.parse(event.startsAt||'');
      return !Number.isFinite(start)||start>=now;
    });
  }
  function createEventCard(event,status='') {
    const km=state.discoverCenter?distance(state.discoverCenter,event).toFixed(1):'';
    const imageUrl=safeExternalUrl(event.imageUrl||event.image);
    const image=imageUrl?`<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(event.name)}" loading="lazy" referrerpolicy="no-referrer">`:'<div class="event-image-fallback">♪</div>';
    const card=document.createElement('article');
    card.className='event-card';
    card.innerHTML=`<div class="event-image">${image}</div><div class="event-card-body"><div class="event-card-topline"><span class="category-chip">${escapeHtml(event.category||'Event')}</span><span class="distance-label">${km?`${km} km`:''}</span></div>${status?`<span class="event-live-status ${status==='live'?'is-live':''}">${escapeHtml(eventActivityLabel(status))}</span>`:''}<h3>${escapeHtml(event.name)}</h3><p class="event-date">${escapeHtml(eventDateLabel(event))}</p><p class="event-venue">${escapeHtml(event.venue||event.address||'Venue details unavailable')}${event.address&&event.venue?` · ${escapeHtml(event.address)}`:''}</p><div class="event-actions"><button class="button button-secondary" data-event-details="${escapeHtml(event.id)}">Details</button><button class="button button-secondary" data-event-map="${escapeHtml(event.id)}">${state.language==='nl'?'Kaart':'Map'}</button><button class="button button-secondary" data-event-save="${escapeHtml(event.id)}">${state.language==='nl'?'Bewaar':'Save'}</button><a class="button button-primary" href="${escapeHtml(safeExternalUrl(event.url))}" target="_blank" rel="noopener noreferrer">${state.language==='nl'?'Tickets':'Tickets'} ↗</a><a class="button button-secondary" href="${directionsUrl(event.lat,event.lng)}" target="_blank" rel="noopener noreferrer">${state.language==='nl'?'Route':'Directions'} ↗</a></div></div>`;
    $('.event-actions',card).append(sendSpotButton(event));
    const img=$('img',card);
    if(img)img.addEventListener('error',()=>{img.replaceWith(Object.assign(document.createElement('div'),{className:'event-image-fallback',textContent:'♪'}));},{once:true});
    return card;
  }
  function currentAndUpcomingEvents() {
    pruneExpiredEvents();
    const now=Date.now();
    const term=state.discoverSearchTerm.trim().toLocaleLowerCase();
    return state.events.map(event=>({event,status:eventActivityState(event,now)}))
      .filter(item=>item.status)
      .filter(({event})=>!term||[event.name,event.venue,event.address,event.category].join(' ').toLocaleLowerCase().includes(term))
      .sort((a,b)=>{
        const statusOrder={live:0,soon:1,today:2};
        const statusDifference=statusOrder[a.status]-statusOrder[b.status];
        if(statusDifference)return statusDifference;
        const first=Date.parse(a.event.startsAt||'')||Number.MAX_SAFE_INTEGER;
        const second=Date.parse(b.event.startsAt||'')||Number.MAX_SAFE_INTEGER;
        return first-second;
      });
  }
  function setEventPanelOpen(open) {
    state.eventPanelOpen=open;
    const panel=$('#live-events-panel'),content=$('#events-content'),toggle=$('#events-toggle');
    if(!panel||!content||!toggle)return;
    panel.classList.toggle('is-collapsed',!open);
    content.classList.toggle('hidden',!open);
    toggle.setAttribute('aria-expanded',String(open));
    $('span',toggle).textContent=t(open?'events.hide':'events.show');
  }
  function renderEvents(message='') {
    const grid=$('#events-grid'),status=$('#events-status');
    if(!grid||!status)return;
    pruneExpiredEvents();
    grid.replaceChildren();
    const headline=$('#events-headline-status');
    if(headline)headline.textContent=state.events.length
      ?state.language==='nl'
        ?`${state.events.length} ${state.events.length===1?'evenement':'evenementen'} gevonden`
        :`${state.events.length} ${state.events.length===1?'event':'events'} found`
      :t('events.description');
    const happeningNow=state.events.filter(event=>eventActivityState(event)==='live').length;
    status.textContent=message|| (state.events.length
      ?state.language==='nl'
        ?`${happeningNow?`${happeningNow} nu bezig · `:''}${state.events.length} ${state.events.length===1?'evenement':'evenementen'} van Ticketmaster. Controleer de agenda voordat je vertrekt.`
        :`${happeningNow?`${happeningNow} happening now · `:''}${state.events.length} ${state.events.length===1?'event':'events'} from Ticketmaster. Check the listing before you go.`
      :'No nearby Ticketmaster events were returned for this search. Try a wider area or the event search links above.');
    state.events.forEach(event=>grid.append(createEventCard(event,eventActivityState(event))));
    if(!message&&state.events.length&&state.discoverView!=='now')state.eventPanelOpen=true;
    setEventPanelOpen(state.eventPanelOpen);
  }
  async function loadNearbyEvents(center,radiusMeters,requestId,forceRefresh=false) {
    const radiusKm=Math.min(50,Math.max(1,Math.round(radiusMeters/1000)));
    if(!state.supabase||!verifiedId) {
      state.eventStatusMessage=t('events.setupNeeded');
      renderEvents(state.eventStatusMessage);renderDiscover();
      return;
    }
    const key=`${center.lat.toFixed(3)},${center.lng.toFixed(3)}:${radiusKm}`;
    const cached=state.eventCache.get(key);
    if(!forceRefresh&&cached&&Date.now()-cached.savedAt<600000) {
      if(requestId!==state.eventRequestId)return;
      state.events=cached.events;state.eventStatusMessage='';renderEvents();renderMapMarkers();updateSpinControls();renderDiscover();return;
    }
    state.eventStatusMessage=state.language==='nl'?'Live evenementen zoeken…':'Searching live events…';
    renderEvents(state.eventStatusMessage);renderDiscover();
    try {
      const {data,error}=await state.supabase.functions.invoke('nearby-events',{body:{lat:center.lat,lng:center.lng,radiusKm}});
      if(requestId!==state.eventRequestId)return;
      if(error)throw new Error(data?.error||error.message||'The event service could not be reached.');
      if(data?.error)throw new Error(data.error);
      if(!Array.isArray(data?.events))throw new Error('The event service returned an unexpected response.');
      state.events=data.events.flatMap(item=>{
        const lat=Number(item.lat),lng=Number(item.lng),url=safeExternalUrl(item.url);
        if(!item.id||!item.name||!url||!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lng)||lng < -180||lng>180)return[];
        return[{
          id:`tm-${String(item.id)}`,eventId:String(item.id),name:String(item.name),lat,lng,
          address:String(item.address||''),venue:String(item.venue||''),category:String(item.category||'Event'),
          imageUrl:safeExternalUrl(item.image),startsAt:String(item.startsAt||''),endsAt:String(item.endsAt||''),localDate:String(item.localDate||''),
          localTime:String(item.localTime||''),timezone:String(item.timezone||''),url,source:'Ticketmaster'
        }];
      });
      if(!state.eventCache.has(key)&&state.eventCache.size>=25)state.eventCache.delete(state.eventCache.keys().next().value);
      state.eventCache.set(key,{events:state.events,savedAt:Date.now()});
      state.eventStatusMessage='';
      renderEvents();renderMapMarkers();updateSpinControls();
      renderDiscover();
    } catch(error) {
      if(requestId!==state.eventRequestId)return;
      console.warn('Ticketmaster events could not be loaded:',error.message);
      state.events=[];
      state.eventStatusMessage=error.message||'Ticketmaster events are temporarily unavailable. Use the event search links above.';
      renderEvents(state.eventStatusMessage);
      renderMapMarkers();updateSpinControls();renderDiscover();
    }
  }
  function loadDiscoverPhotos(places,cacheKey,savedAt,radius,source) {
    const photoController=new AbortController();state.photoController=photoController;
    void addWikipediaPhotos(places,photoController.signal).then(()=>{
      if(photoController.signal.aborted||state.photoController!==photoController||state.discover!==places)return;
      renderDiscover();state.discoverCache.set(cacheKey,{places,savedAt,radius,source,scope:state.discoverScope});renderMapMarkers();
    }).catch(error=>{
      if(!photoController.signal.aborted)console.info('Optional place photos could not be loaded:',error.message);
    }).finally(()=>{
      if(state.photoController===photoController)state.photoController=null;
    });
  }
  async function findDiscover(forceRefresh=false,useGps=false,requestedKind=state.discoverKind) {
    cancelDiscoverSpin();
    if(state.discoverController)state.discoverController.abort();
    if(state.photoController)state.photoController.abort();
    const controller=new AbortController();state.discoverController=controller;
    const eventRequestId=++state.eventRequestId;
    state.eventPanelOpen=true;
    state.events=[];
    state.eventStatusMessage='';
    renderEvents(msg('text173'));
    const status=$('#discover-status');status.textContent=state.language==='nl'?'Echte plekken in de buurt zoeken…':'Finding real places around you…';
    state.discover=[];state.discoverVisibleCount=48;state.discoverCenter=null;state.discoverRadius=0;state.discoverScope='nearby';state.discoverLoading=true;state.discoverError='';
    renderDiscover();renderMapMarkers();
    const radius=Number($('#distance-filter').value)||state.discoveryRadiusPreference;
    try{
      const selectedCenter=state.selected?.source==='map'||state.selected?.source==='search';
      const typedPlaceSearch=!useGps&&selectedCenter&&Boolean(state.selected.discoverSearchTerm);
      const areaId=!useGps&&selectedCenter?state.selected.discoverAreaId:null;
      state.discoverScope=areaId?'area':'nearby';
      renderDiscover();
      const areaName=areaId?state.selected.name:'';
      let center=useGps?await locateUser():(selectedCenter?{lat:state.selected.lat,lng:state.selected.lng}:state.currentPosition);
      if(!center&&$('#nearby-opt').checked&&!document.hidden&&navigator.permissions?.query){
        const permission=await navigator.permissions.query({name:'geolocation'});
        if(permission.state==='granted')center=await locateUser();
      }
      if(!center)throw Error(state.language==='nl'?'Zoek een plaats, tik op de kaart of kies je huidige locatie.':'Search, tap the map or choose your current location.');
      if(controller.signal.aborted||state.discoverController!==controller)return [];
      eventSearchLinks(center);
      if(state.page!=='map'&&state.map&&!state.selected&&state.map.getZoom()===2){
        state.map.setView([center.lat,center.lng],13,{animate:false});
      }
      state.discoverCenter=center;
      const eventPromise=loadNearbyEvents(center,radius,eventRequestId,forceRefresh&&useGps);
      state.eventPromise=eventPromise;
      void eventPromise.then(()=>{if(state.eventPromise===eventPromise)state.eventPromise=null;},()=>{if(state.eventPromise===eventPromise)state.eventPromise=null;});
      const cacheKey=areaId?`area:${areaId}`:typedPlaceSearch
        ?`place:${state.selected.discoverSearchTerm.toLocaleLowerCase()}:${center.lat.toFixed(3)},${center.lng.toFixed(3)}:${radius}`
        :`${center.lat.toFixed(3)},${center.lng.toFixed(3)}:${radius}`;
      const scopedCacheKey=`${cacheKey}:kind:${requestedKind}`;
      const cached=state.discoverCache.get(scopedCacheKey);
      if(!forceRefresh&&cached&&Date.now()-cached.savedAt<300000) {
        state.discover=cached.places;state.discoverLoadedAt=cached.savedAt;
        state.discoverRadius=cached.radius||radius;state.discoverCenter=center;
        state.discoverScope=cached.scope||(areaId?'area':'nearby');
        state.discoverSource=cached.source||'Overpass';
        state.discoverLoading=false;state.discoverError='';
        renderDiscover();renderMapMarkers();
        if(state.page==='map')focusMapOnNearbyPlaces();
        status.textContent=discoveryStatus(cached.savedAt,state.discover.length,state.discoverRadius,state.discoverScope==='area'?areaName:'');
        $('#discover-freshness').textContent=`Nearby map data checked ${timeLabel(cached.savedAt)} at ${new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(cached.savedAt)}.`;
        loadDiscoverPhotos(cached.places,scopedCacheKey,cached.savedAt,cached.radius||radius,cached.source||'Overpass');
        return state.discover;
      }
      const radii=[radius];
      let places=[],searchedRadius=radius,source='Overpass',scope=areaId?'area':'nearby',overpassError=null;
      if(location.protocol!=='file:'){
        try{
          for(const candidateRadius of radii){
            const data=await fetchOverpass(discoverQuery(candidateRadius,center,requestedKind,areaId),controller.signal);
            places=parseDiscoverElements(data).sort((a,b)=>{
              const value=place=>(place.isNamed?30:0)+(place.website?7:0)+(place.imageUrl?6:0)+(place.openingHours?3:0)+(place.address?2:0);
              const rank=value(b)-value(a);
              return rank||distance(center,a)-distance(center,b);
            });
            searchedRadius=candidateRadius;
            scope=areaId?'area':'nearby';
            if(places.length>=20||candidateRadius===radii[radii.length-1])break;
          }
        }catch(error){
          if(error.name==='AbortError')throw error;
          overpassError=error;
          console.info('Overpass unavailable; trying OpenStreetMap place search:',error.message);
        }
      }else if(areaId){
        throw new Error('Exact town-boundary search requires opening SpotSave over localhost or HTTPS.');
      }
      if(!areaId&&!typedPlaceSearch&&(location.protocol==='file:'||!places.length)){
        try{
          const fallbackResults=await fetchNominatimPlaces(center,radius,controller.signal);
          const fallbackPlaces=requestedKind==='all'?fallbackResults:fallbackResults.filter(place=>place.kind===requestedKind);
          if(fallbackPlaces.length){
            const merged=new Map([...places,...fallbackPlaces].map(place=>[place.id,place]));
            places=[...merged.values()].sort((a,b)=>distance(center,a)-distance(center,b));
            source='OpenStreetMap search';
            scope='nearby';
          }
        }catch(error){
          if(error.name==='AbortError')throw error;
          overpassError=overpassError||error;
          console.info('Nearby OpenStreetMap search fallback failed:',error.message);
        }
      }
      if(controller.signal.aborted||state.discoverController!==controller)return [];
      if(!places.length&&overpassError)throw overpassError;
      state.discoverScope=scope;
      state.discoverSource=source;
      state.discover=places;
      const savedAt=Date.now();
      state.discoverLoadedAt=savedAt;state.discoverRadius=searchedRadius;state.discoverCenter=center;state.discoverLoading=false;
      if(state.discoverCache.size>=12)state.discoverCache.delete(state.discoverCache.keys().next().value);
      state.discoverCache.set(scopedCacheKey,{places:state.discover,savedAt,radius:searchedRadius,source,scope});
      renderDiscover();renderMapMarkers();
      if(state.page==='map')focusMapOnNearbyPlaces();
      status.textContent=discoveryStatus(savedAt,state.discover.length,searchedRadius,scope==='area'?areaName:'');
      $('#discover-freshness').textContent=typedPlaceSearch&&!areaId
        ?(state.language==='nl'
          ?`Geen exacte stadsgrens beschikbaar; alleen gezocht binnen ${Math.round(searchedRadius/1000)} km van ${state.selected.name}.`
          :`No exact town boundary is available; results are limited to ${Math.round(searchedRadius/1000)} km from ${state.selected.name}.`)
        :state.discoverSource==='OpenStreetMap search'
        ?(location.protocol==='file:'
          ?(state.language==='nl'?'Voor alle sportveldjes: open SpotSave via localhost/HTTPS (bijvoorbeeld VS Code Live Server). Dit bestandsvenster kan niet alle kaartdata ophalen.':'For all mapped sports fields, open SpotSave over localhost/HTTPS (for example, VS Code Live Server). This file view cannot fetch all map data.')
          :(state.language==='nl'?'Zoekresultaten van OpenStreetMap. Niet elke plek is op de kaart vastgelegd.':'OpenStreetMap search results. Not every place is listed in the map data.'))
        :`Nearby map data checked ${new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(savedAt)}. Public map data can lag behind what’s on the ground.`;
      loadDiscoverPhotos(places,scopedCacheKey,savedAt,searchedRadius,source);
      return places;
    }catch(error){
      if(error.name==='AbortError'||controller.signal.aborted||state.discoverController!==controller)return [];
      const errorMessage=typeof error?.message==='string'?error.message:String(error||'Nearby places could not be loaded.');
      state.discoverLoading=false;
      state.discoverError=errorMessage;
      if(!state.discoverCenter)renderEvents(msg('text172'));
      status.textContent=errorMessage.includes('Open SpotSave over localhost or HTTPS')
        ?errorMessage
        :errorMessage.includes('denied')||errorMessage.includes('Location')
        ?errorMessage
        :errorMessage.includes('timed out')
          ?errorMessage
          :errorMessage.includes('returned')
            ?'The public map service is busy right now. Try again in a moment or choose a smaller radius.'
            :'Nearby places could not be loaded. Check your connection and try again.';
      renderDiscover();
      renderMapMarkers();
      return [];
    }finally{if(state.discoverController===controller)state.discoverController=null;}
  }
  function discoveryStatus(checkedAt,count,radius,areaName='') {
    const time=new Intl.DateTimeFormat(state.language==='nl'?'nl-NL':'en-US',{hour:'numeric',minute:'2-digit'}).format(checkedAt);
    if(count===0)return areaName
      ?state.language==='nl'?`Geen plekken gevonden binnen ${areaName}.`:`No places found inside ${areaName}.`
      :state.language==='nl'
        ?`Geen benoemde plekken gevonden binnen ${Math.round(radius/1000)} km. Probeer een andere categorie of locatie.`
        :`No named places found within ${Math.round(radius/1000)} km. Try another category or location.`;
    const amount=count>=20?(state.language==='nl'?'20+ plekken':'20+ places'):`${count} ${state.language==='nl'?'plekken':'places'}`;
    const target=count>=20?'':state.language==='nl'?' · minder dan 20 echte plekken gevonden':' · fewer than 20 real places found';
    const widened=!areaName&&radius>Number($('#distance-filter').value)?(state.language==='nl'?` · zoekgebied vergroot tot ${Math.round(radius/1000)} km`:` · search extended to ${Math.round(radius/1000)} km`):'';
    const region=areaName?` in ${areaName}`:state.language==='nl'?' in de buurt':' nearby';
    return state.language==='nl'
      ?`${amount}${region} · bijgewerkt ${time}${target}${widened} · ${state.discoverSource==='OpenStreetMap search'?'OpenStreetMap zoeken':'OpenStreetMap'}`
      :`${amount}${region} · checked ${time}${target}${widened} · ${state.discoverSource==='OpenStreetMap search'?'OpenStreetMap search':'OpenStreetMap'}`;
  }
  function savedPlaceKind(place) {
    const category=String(place.category||'').toLocaleLowerCase();
    if(/food|restaurant|cafe|drink|eten|bakker|koffie/.test(category))return'food';
    if(/sport|play|fitness|spel/.test(category))return'sports';
    if(/nature|natuur|water|park/.test(category))return'nature';
    if(/night|bar|club|uitgaan/.test(category))return'nightlife';
    if(/shop|winkel/.test(category))return'shopping';
    if(/culture|cultuur|museum|art/.test(category))return'culture';
    return'';
  }
  function discoveryPlaceScore(place,origin,kinds,names) {
    let score=0;
    if(state.discoverInterests.has(place.kind))score+=7;
    const sameKind=kinds.get(place.kind)||[];
    score+=Math.min(3,sameKind.length)*1.5;
    if(sameKind.some(saved=>saved.favorite))score+=2;
    if(place.isNamed)score+=1;
    if(place.website)score+=0.35;
    if(place.imageUrl)score+=0.2;
    if(origin)score-=Math.min(50,distance(origin,place))*0.12;
    if((names.get(place.name.toLocaleLowerCase())||[]).some(saved=>distance(saved,place)<0.1))score-=3;
    return score;
  }
  function filteredDiscoverPlaces() {
    const term=state.discoverSearchTerm.trim().toLocaleLowerCase();
    const origin=state.discoverCenter||state.currentPosition;
    const places=state.discover.filter(passesFilters).filter(place=>(state.discoverKind==='all'||place.kind===state.discoverKind)
      &&(!term||[place.name,place.address,place.category,place.description,place.cuisine,place.sport].join(' ').toLocaleLowerCase().includes(term)));
    const kinds=new Map(),names=new Map(),scores=new Map();
    for(const p of state.places)for(const [index,key] of [[kinds,savedPlaceKind(p)],[names,p.name.toLocaleLowerCase()]]){
      if(!index.has(key))index.set(key,[]);
      index.get(key).push(p);
    }
    if(state.discoverView!=='nearby'||!origin)for(const p of places)scores.set(p,discoveryPlaceScore(p,origin,kinds,names));
    return places.sort((first,second)=>{
      if(state.discoverView==='nearby'&&origin)return distance(origin,first)-distance(origin,second);
      const scoreDifference=scores.get(second)-scores.get(first);
      return scoreDifference||(origin?distance(origin,first)-distance(origin,second):0);
    });
  }
  function renderFriendsDiscoveries(grid) {
    if(!state.supabase||!state.socialUser) {
      const empty=document.createElement('section');empty.className='discover-empty-state';
      const heading=document.createElement('h3');heading.textContent=t('discover.viewFriends');
      const message=document.createElement('p');message.textContent=t('discover.friendSignIn');
      const button=document.createElement('button');button.className='button button-primary';button.type='button';button.dataset.connectAccount='';button.textContent=t('friends.connect');
      button.addEventListener('click',openSocialAccess);
      empty.append(heading,message,button);grid.append(empty);return;
    }
    if(!state.socialPosts.length) {
      const empty=document.createElement('section');empty.className='discover-empty-state';
      const heading=document.createElement('h3');heading.textContent=t('discover.viewFriends');
      const message=document.createElement('p');message.textContent=t('discover.friendEmpty');
      const button=document.createElement('button');button.className='button button-secondary';button.type='button';button.dataset.page='friends';button.textContent=t('nav.friends');
      button.addEventListener('click',()=>switchPage('friends'));
      empty.append(heading,message,button);grid.append(empty);return;
    }
    const term=state.discoverSearchTerm.trim().toLocaleLowerCase();
    const posts=state.socialPosts.filter(post=>!term||[post.place_name,post.place_address,post.caption].join(' ').toLocaleLowerCase().includes(term))
      .sort((first,second)=>(second.likes?.length||0)-(first.likes?.length||0)||new Date(second.created_at)-new Date(first.created_at));
    if(!posts.length){grid.innerHTML='<div class="inline-status">'+msg('text128')+'</div>';return;}
    posts.forEach(post=>{
      const photo=safeExternalUrl(post.photoUrl);
      const image=photo?`<img src="${escapeHtml(photo)}" alt="${escapeHtml(post.place_name)}" loading="lazy" referrerpolicy="no-referrer">`:'<div class="event-image-fallback">⌖</div>';
      const author=post.author?.display_name||post.author?.username||'SpotSave friend';
      const card=document.createElement('article');card.className='discover-friend-card';
      card.innerHTML=`<div class="discover-friend-photo">${image}</div><div class="discover-friend-body"><p class="discover-friend-author">${t('discover.fromFriend')} ${escapeHtml(author)} · ${timeLabel(post.created_at)}</p><h3>${escapeHtml(post.place_name)}</h3><p>${escapeHtml(post.place_address||`${Number(post.latitude).toFixed(5)}, ${Number(post.longitude).toFixed(5)}`)}</p>${post.caption?`<p class="feed-note">${escapeHtml(post.caption)}</p>`:''}<div class="discover-friend-actions"><button class="button button-secondary" type="button" data-discover-friend-map="${escapeHtml(post.id)}">${t('discover.spinMap')}</button><a class="button button-primary" href="${directionsUrl(post.latitude,post.longitude)}" target="_blank" rel="noopener noreferrer">${t('discover.spinDirections')}</a></div></div>`;
      $('.discover-friend-actions',card).append(sendSpotButton(fromPost(post)));
      const img=$('img',card);
      if(img)img.addEventListener('error',()=>img.closest('.discover-friend-photo')?.replaceChildren(Object.assign(document.createElement('div'),{className:'event-image-fallback',textContent:'⌖'})),{once:true});
      grid.append(card);
    });
  }
  function renderNowDiscoveries(grid,origin) {
    const events=currentAndUpcomingEvents();
    if(events.length) {
      events.forEach(({event,status})=>grid.append(createEventCard(event,status)));
      return;
    }
    const empty=document.createElement('section');empty.className='discover-empty-state';
    const heading=document.createElement('h3');heading.textContent=t('discover.viewNow');
    const message=document.createElement('p');message.textContent=state.eventStatusMessage||t('discover.nowEmpty');
    empty.append(heading,message);
    if(!state.supabase&&!state.eventStatusMessage) {
      const setup=document.createElement('p');setup.textContent=t('events.setupNeeded');empty.append(setup);
    }
    if(origin) {
      const nearby=document.createElement('a');nearby.className='button button-secondary';nearby.href=googleMapsNearbyUrl(origin,'events and activities today');nearby.target='_blank';nearby.rel='noopener noreferrer';nearby.textContent=state.language==='nl'?'Zoek evenementen in de buurt ↗':'Search nearby events ↗';empty.append(nearby);
    }
    const openEvents=document.createElement('button');openEvents.className='button button-secondary';openEvents.type='button';openEvents.dataset.eventsOpen='true';openEvents.textContent=state.language==='nl'?'Toon agenda-links':'Show event links';openEvents.addEventListener('click',()=>setEventPanelOpen(true));empty.append(openEvents);
    grid.append(empty);
  }
  function renderSmartPlan() {
    const preview=$('#smart-plan-preview'),status=$('#smart-plan-status');
    if(!preview||!status)return;
    preview.replaceChildren();
    const saveButton=$('#save-smart-plan'),shareButton=$('#share-smart-plan'),friendsButton=$('#smart-plan-friends');
    const hasPlan=state.smartPlan.length>0;
    saveButton.classList.toggle('hidden',!hasPlan);
    saveButton.disabled=state.smartPlanSaved;
    saveButton.textContent=t(state.smartPlanSaved?'discover.planSaved':'discover.planSave');
    shareButton.classList.toggle('hidden',!hasPlan||!state.supabase||!state.socialUser||!state.activeSharedMap);
    friendsButton.classList.toggle('hidden',!hasPlan);
    if(!hasPlan)return;
    state.smartPlan.forEach((place,index)=>{
      const stop=document.createElement('article');stop.className='smart-plan-stop';
      const number=document.createElement('span');number.className='smart-plan-stop-index';number.textContent=String(index+1);
      const copy=document.createElement('div');copy.className='smart-plan-stop-copy';
      const title=document.createElement('strong');title.textContent=place.name;
      const detail=document.createElement('small');detail.textContent=place.eventId?`${t('events.title')} · ${eventDateLabel(place)}`:`${place.category||t('discover.viewNearby')}${place.address?` · ${place.address}`:''}`;
      copy.append(title,detail);stop.append(number,copy,sendSpotButton(place));preview.append(stop);
    });
    status.textContent=t('discover.planReady');
  }
  function renderDiscover() {
    renderHome();const grid=$('#discover-grid');grid.replaceChildren();
    updateSpinLocationStatus();updateSpinControls();
    if(state.spinOptions.length&&!state.spinBusy){
      renderSpinWheel();
      const selected=state.spinOptions.find(place=>place.id===state.spinSelectedId);
      if(selected)renderSpinResult(selected);
    }
    $$('[data-discover-view]').forEach(button=>{
      const active=button.dataset.discoverView===state.discoverView;
      button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));
    });
    $$('[data-interest]').forEach(button=>{
      const active=state.discoverInterests.has(button.dataset.interest);
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
    });
    const origin=state.discoverCenter||((state.selected&&state.selected.source!=='current')?{lat:state.selected.lat,lng:state.selected.lng}:state.currentPosition);
    renderSmartPlan();
    if(state.discoverView==='friends'){renderFriendsDiscoveries(grid);return;}
    if(state.discoverView==='now'){renderNowDiscoveries(grid,origin);return;}
    const places=filteredDiscoverPlaces();
    if(!state.discover.length){
      const empty=document.createElement('section');empty.className='discover-empty-state';
      const heading=document.createElement('h3');
      heading.textContent=state.discoverLoading
        ?(state.language==='nl'?'Plekken in de buurt zoeken…':'Finding nearby places…')
        :(state.language==='nl'?'Nog geen plekken gevonden':'No nearby places loaded');
      const message=document.createElement('p');
      message.textContent=state.discoverLoading
        ?(state.language==='nl'?'We halen echte locaties op uit de kaartdata.':'Loading real locations from live map data.')
        :state.discoverError
          ?state.discoverError
          :t('discover.planEmpty');
      empty.append(heading,message);
      if(origin){
        const link=document.createElement('a');link.className='button button-secondary';
        link.href=googleMapsNearbyUrl(origin);link.target='_blank';link.rel='noopener noreferrer';
        link.textContent=state.language==='nl'?'Bekijk dingen in de buurt op Google Maps ↗':'Explore nearby in Google Maps ↗';
        empty.append(link);
      }
      grid.append(empty);
      return;
    }
    if(!places.length){
      const empty=document.createElement('div');empty.className='inline-status';
      empty.textContent=state.language==='nl'?'Geen plekken gevonden die bij deze zoekopdracht passen.':'No nearby places match this search.';
      grid.append(empty);return;
    }
    const visiblePlaces=places.slice(0,state.discoverVisibleCount);
    visiblePlaces.forEach(place=>{
      const km=origin?distance(origin,place).toFixed(1):'';
      const icon=discoverIcon(place);
      const image=place.imageUrl?`<img src="${escapeHtml(place.imageUrl)}" alt="${escapeHtml(place.name)}" loading="lazy" referrerpolicy="no-referrer">`:`<div class="image-fallback">${icon}</div>`;
      const details=[place.sport?`Activity: ${place.sport.replaceAll(';',', ')}`:'',place.cuisine?`Cuisine: ${place.cuisine.replaceAll(';',', ')}`:'',place.fee?`Fee listed: ${place.fee}`:'',place.access?`Access: ${place.access}`:''].filter(Boolean);
      const website=place.website?`<a class="card-source-link" href="${escapeHtml(place.website)}" target="_blank" rel="noopener noreferrer">Website ↗</a>`:`<a class="card-source-link" href="${escapeHtml(placeSearchUrl(place))}" target="_blank" rel="noopener noreferrer">${state.language==='nl'?'Zoek online ↗':'Find online ↗'}</a>`;
      const wiki=place.wikipedia?`<a class="card-source-link" href="https://${escapeHtml(place.wikipedia.split(':')[0])}.wikipedia.org/wiki/${encodeURIComponent(place.wikipedia.split(':').slice(1).join(':')).replaceAll('%20','_')}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>`:'';
      const photoCredit=place.imageCreditUrl?`<a class="photo-credit" href="${escapeHtml(place.imageCreditUrl)}" target="_blank" rel="noopener noreferrer">Photo source</a>`:'';
      const photoSearch=`<a class="card-source-link" href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(`${place.name} ${place.address||''}`)}" target="_blank" rel="noopener noreferrer">Find photos ↗</a>`;
      const mapUrl=place.osmUrl||`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=17/${place.lat}/${place.lng}`;
      const hours=place.openingHours?`<div class="data-chip">Hours listed · ${escapeHtml(place.openingHours)}</div>`:'';
      const address=place.address?`<p>${escapeHtml(place.address)}</p>`:'';
      const description=place.description?`<p class="discover-description">${escapeHtml(place.description)}</p>`:`<p class="discover-description">Mapped as a ${escapeHtml(place.category.toLowerCase())} in OpenStreetMap.</p>`;
      const card=document.createElement('article');card.className='discover-card';card.dataset.placeId=place.id;
      card.innerHTML=`<div class="place-image">${image}${photoCredit}</div><div class="place-card-body"><div class="discover-card-topline"><span class="category-chip">${icon} ${escapeHtml(place.category)}</span><span class="distance-label">${km?`${km} km`:'Nearby'}</span></div><h3>${escapeHtml(place.name)}</h3>${address}${description}${hours}${details.length?`<div class="data-chip-row">${details.map(detail=>`<span class="data-chip">${escapeHtml(detail)}</span>`).join('')}</div>`:''}<div class="card-links">${website}${wiki}${place.phone?`<a class="card-source-link" href="tel:${escapeHtml(place.phone.replace(/[^\d+*#;]/g,''))}">${msg('text129')}</a>`:''}${place.imageUrl?'':photoSearch}<a class="card-source-link" href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer">OpenStreetMap ↗</a></div><div class="discover-actions"><button class="button button-primary" data-discover-save="${escapeHtml(place.id)}">${msg('text130')}</button><button class="button button-secondary" data-discover-details="${escapeHtml(place.id)}">Details</button><button class="button button-secondary" data-discover-map="${escapeHtml(place.id)}">${msg('text131')}</button><a class="button button-secondary" href="${directionsUrl(place.lat,place.lng)}" target="_blank" rel="noopener noreferrer">${msg('text115')}</a></div></div>`;
      const img=$('img',card);
      if(img)img.addEventListener('error',()=>{img.replaceWith(Object.assign(document.createElement('div'),{className:'image-fallback',textContent:icon}));},{once:true});
      $('.discover-actions',card).append(sendSpotButton(place),action(msg('outing'),()=>chooseOuting([place])));grid.append(card);
    });
    if(places.length>visiblePlaces.length){
      const more=document.createElement('button');
      more.className='button button-secondary discover-load-more';
      more.type='button';more.dataset.discoverMore='true';
      more.textContent=`${t('discover.loadMore')} (${places.length-visiblePlaces.length})`;
      grid.append(more);
    }
  }
  function setDiscoverView(view) {
    if(!['for-you','nearby','now','friends'].includes(view))return;
    state.discoverView=view;
    if(view==='now')setEventPanelOpen(false);
    renderDiscover();
  }
  function showFriendDiscoveryOnMap(postId) {
    const post=state.socialPosts.find(item=>item.id===postId);
    if(!post)return;
    state.selected={id:post.id,lat:Number(post.latitude),lng:Number(post.longitude),name:post.place_name,address:post.place_address||'',source:'social'};
    state.followLocation=false;updateSelection();drawSelectedMarker();switchPage('map');
    window.setTimeout(()=>state.map?.setView([post.latitude,post.longitude],16),100);
  }
  async function buildSmartPlan() {
    const status=$('#smart-plan-status'),button=$('#build-smart-plan'),minutes=Number($('#smart-plan-duration').value)||120;
    status.textContent='';
    button.disabled=true;
    try {
      if(!state.discover.length&&!state.discoverLoading)await findDiscover();
      if(state.discoverLoading) {
        status.textContent=state.language==='nl'?'Plekken in de buurt worden nog geladen…':'Nearby places are still loading…';
        return;
      }
      if(state.eventPromise)await state.eventPromise;
      const now=Date.now(),duration=minutes*60*1000;
      const candidates=filteredDiscoverPlaces();
      const events=state.events.map(event=>({event,status:eventActivityState(event,now)}))
        .filter(({event,status:activityStatus})=>{
          if(activityStatus==='live')return true;
          const start=Date.parse(event.startsAt||'');
          return Number.isFinite(start)&&start>now&&start<=now+duration;
        })
        .sort((first,second)=>{
          const firstStart=Date.parse(first.event.startsAt||'')||now;
          const secondStart=Date.parse(second.event.startsAt||'')||now;
          return firstStart-secondStart;
        });
      const maxStops=Math.max(1,Math.min(4,Math.floor(minutes/75)));
      const plan=[];
      if(events.length&&maxStops>0)plan.push(events[0].event);
      for(const place of candidates) {
        if(plan.length>=maxStops)break;
        if(!plan.some(item=>item.id===place.id))plan.push(place);
      }
      state.smartPlan=plan;state.smartPlanSaved=false;
      if(!plan.length) {
        status.textContent=state.language==='nl'?'Geen suggesties gevonden. Probeer een grotere straal of een andere categorie.':'No suggestions were found. Try a wider radius or another category.';
        renderSmartPlan();return;
      }
      renderSmartPlan();
    } catch(error) {
      status.textContent=`${state.language==='nl'?'Het plan kon niet worden gemaakt':'Could not build the plan'}: ${error.message}`;
    } finally {button.disabled=false;}
  }
  async function saveSmartPlan() {
    if(!state.db||!state.smartPlan.length)return;
    const newPlaces=[],placeIds=[];
    const id=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      state.smartPlan.forEach(activity=>{
        const existing=state.places.find(saved=>(activity.eventId&&saved.eventId===activity.eventId)
          ||(saved.name.toLocaleLowerCase()===activity.name.toLocaleLowerCase()&&distance(saved,activity)<0.1));
        if(existing){placeIds.push(existing.id);return;}
        const saved={
          id:crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name:activity.name,lat:Number(activity.lat),lng:Number(activity.lng),address:activity.address||'',
          category:activity.eventId?'Event':activity.category||'Other',note:activity.eventId?`${eventDateLabel(activity)}${activity.url?` · ${activity.url}`:''}`:'',
          favorite:false,createdAt:Date.now(),photo:null,photoCreditUrl:activity.imageCreditUrl||'',
          source:activity.eventId?'Ticketmaster':'discover',eventId:activity.eventId||'',
          eventStartsAt:activity.startsAt||'',eventEndsAt:activity.endsAt||'',eventLocalDate:activity.localDate||'',
          eventLocalTime:activity.localTime||'',eventTimezone:activity.timezone||'',eventVenue:activity.venue||'',eventUrl:activity.url||'',
          imageUrl:activity.imageUrl||''
        };
        newPlaces.push(saved);placeIds.push(saved.id);
      });
      const outing={id,name:state.language==='nl'?'Slim buurtuitje':'Smart nearby outing',placeIds,createdAt:Date.now()};
      const rows=await Promise.all(newPlaces.map(place=>sealRecord(PLACE_STORE,place)));
      const savedOuting=await sealRecord(OUTING_STORE,outing);
      await new Promise((resolve,reject)=>{
        const tx=state.db.transaction([PLACE_STORE,OUTING_STORE],'readwrite');
        tx.oncomplete=resolve;
        tx.onabort=()=>reject(tx.error);
        for(const row of rows)tx.objectStore(PLACE_STORE).add(row);
        tx.objectStore(OUTING_STORE).add(savedOuting);
      });
      state.places=[...newPlaces,...state.places];state.outings.unshift(outing);
      state.smartPlanSaved=true;
      renderPlaces();renderOutings();renderSmartPlan();
      $('#smart-plan-status').textContent=t('discover.planSaved');
      toast(t('discover.planSaved'));
    } catch(error) {
      toast(`${state.language==='nl'?'Het uitje kon niet worden opgeslagen':'Could not save this outing'}: ${error.message}`,true);
    }
  }
  async function shareSmartPlan() {
    const map=state.activeSharedMap;
    if(!state.supabase||!state.socialUser||!map) {
      $('#smart-plan-status').textContent=t('discover.planNoSharedMap');switchPage('friends');revealFriendForm(false);return;
    }
    if(!confirm('Alle locaties in dit plan delen met huidige en toekomstige kaartleden?'))return;
    const button=$('#share-smart-plan');button.disabled=true;
    try {
      const rows=state.smartPlan.map(activity=>({
        map_id:map.id,added_by:state.socialUser.id,place_name:String(activity.name).slice(0,160),
        place_address:String(activity.address||'').slice(0,300),latitude:Number(activity.lat),longitude:Number(activity.lng),
        caption:activity.eventId?`${eventDateLabel(activity)}${activity.url?` · Tickets: ${activity.url}`:''}`:'Suggested from your nearby places.'
      }));
      const {error}=await state.supabase.from('shared_map_places').insert(rows);
      if(error)throw error;
      await loadSharedMapDetails(map.id);await loadSharedMaps();
      $('#smart-plan-status').textContent=t('discover.planShared');
      toast(t('discover.planShared'));
    } catch(error) {
      $('#smart-plan-status').textContent=`${state.language==='nl'?'Delen is niet gelukt':'Could not share the plan'}: ${error.message}`;
    } finally {button.disabled=false;}
  }
  function showDiscoverOnMap(id) {
    const place=state.discover.find(item=>item.id===id)||state.events.find(item=>item.id===id);
    if(!place)return;
    switchPage('map');
    if(!state.map)return;
    state.followLocation=false;
    state.map.setView([place.lat,place.lng],16);
    window.setTimeout(()=>{
      const marker=state.discoverMarkers.get(String(id))||state.eventMarkers.get(String(id));
      if(marker)marker.openTooltip();
    },120);
  }
  function showEventOnMap(id) {
    const event=state.events.find(item=>item.id===id);
    if(!event)return;
    switchPage('map');
    if(!state.map)return;
    state.followLocation=false;
    state.map.setView([event.lat,event.lng],16);
    window.setTimeout(()=>{
      const marker=state.eventMarkers.get(String(id));
      if(marker)marker.openTooltip();
    },120);
  }
  async function saveDiscoveredPlace(place) {
    if(!place||state.discoverSaveId)return;
    state.discoverSaveId=place.id;
    state.selected={lat:place.lat,lng:place.lng,name:place.name,address:place.address,source:place.eventId?'Ticketmaster':'discover',photoCreditUrl:place.imageCreditUrl,imageUrl:place.imageUrl,category:place.eventId?'Event':place.category,eventId:place.eventId,eventStartsAt:place.startsAt,eventEndsAt:place.endsAt,eventLocalDate:place.localDate,eventLocalTime:place.localTime,eventTimezone:place.timezone,eventVenue:place.venue,eventUrl:place.url};
    try {
      if(place.imageUrl&&!place.eventId) {
        try{
          const response=await fetch(place.imageUrl,{mode:'cors'});
          if(!response.ok)throw new Error('The place photo could not be downloaded.');
          const photo=await response.blob();
          if(!photo.type.startsWith('image/')||photo.size>20*1024*1024)throw new Error('The place photo could not be used.');
          state.capturedBlob=photo;
          await persistSelected(true);
          return;
        }catch(error){
          console.info('Mapped photo unavailable:',error.message);
          state.capturedBlob=null;
        }
      }
      if(!place.eventId){
        await keepPlace(place);
        renderHome();
        toast(state.language==='nl'?'Plek bewaard.':'Place saved.');
        return;
      }
      await saveFlow();
    }finally{state.discoverSaveId='';}
  }
  async function createOuting() {
    const id=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const outing={id,name:msg('text154'),placeIds:[],createdAt:Date.now()};
    try{await writeRecord(OUTING_STORE,'add',outing);state.outings.unshift(outing);renderOutings();editOuting(id);}
    catch(error){toast(`Could not create an outing: ${error.message}`,true);}
  }
  function renderOutings() {
    const list=$('#outings-list');list.replaceChildren();
    $('#outings-empty').classList.toggle('hidden',state.outings.length!==0);list.classList.toggle('hidden',state.outings.length===0);
    state.outings.forEach(outing=>{
      const places=outing.placeIds.map(id=>state.places.find(place=>place.id===id)).filter(Boolean);
      const card=document.createElement('article');card.className='outing-card';
      card.innerHTML=`<header><div><span class="eyebrow">${timeLabel(outing.createdAt)}</span><h3>${escapeHtml(outing.name)}</h3></div><button class="button button-secondary" data-edit-outing="${escapeHtml(outing.id)}">Edit outing</button></header><div class="outing-stops">${places.length?places.map((place,index)=>`<span class="outing-stop">${index+1}. ${escapeHtml(place.name)}</span>`).join(''):'<span class="outing-stop">No stops yet — add places from your collection.</span>'}</div><div class="outing-actions"><button class="button button-secondary" data-edit-outing="${escapeHtml(outing.id)}">Add or reorder stops</button>${places.length?`<a class="button button-primary" href="${directionsUrl(places[places.length-1].lat,places[places.length-1].lng)}" target="_blank" rel="noreferrer">Directions ↗</a>`:''}</div>`;
      if(outing.date)card.prepend(el('time','',outing.date));list.append(card);
    });
    renderProfile();
  }
  function editOuting(id) {
    const outing=state.outings.find(item=>item.id===id);if(!outing)return;
    $('#generic-content').innerHTML=`<h2 class="form-title" id="generic-title">${msg('text135')}</h2><p class="form-intro">${msg('text136')}</p><form id="outing-form"><div class="form-field"><label for="outing-name">${msg('text137')}</label><input id="outing-name" maxlength="100" required value="${escapeHtml(outing.name)}"></div><div class="form-field"><label>${msg('text138')}</label><div id="outing-place-list" class="outing-place-list"></div></div><div class="form-actions"><button type="button" class="button button-secondary" data-close="generic-modal">${msg('text97')}</button><button class="button button-primary" type="submit">${msg('text139')}</button></div></form>`;
    const date=input('date',outing.date||'');$('#outing-name').parentElement.after(field(msg('date'),date));
    const list=$('#outing-place-list');
    let orderedIds=outing.placeIds.filter(placeId=>state.places.some(place=>place.id===placeId));
    const renderChoices=()=>{
      list.replaceChildren();
      if(!state.places.length){list.innerHTML='<div class="inline-status">'+msg('text140')+'</div>';return;}
      const orderedPlaces=orderedIds.map(placeId=>state.places.find(place=>place.id===placeId)).filter(Boolean);
      const otherPlaces=state.places.filter(place=>!orderedIds.includes(place.id));
      [...orderedPlaces,...otherPlaces].forEach(place=>{
        const position=orderedIds.indexOf(place.id);
        const row=document.createElement('div');row.className='outing-place-choice';
        row.innerHTML=`<input type="checkbox" aria-label="Add ${escapeHtml(place.name)} to this outing" value="${escapeHtml(place.id)}"${position>=0?' checked':''}><span>${escapeHtml(place.name)}</span>${position>=0?`<div class="outing-reorder"><small>${position+1}</small><button type="button" data-outing-move="up" data-place-id="${escapeHtml(place.id)}" aria-label="Move ${escapeHtml(place.name)} up"${position===0?' disabled':''}>↑</button><button type="button" data-outing-move="down" data-place-id="${escapeHtml(place.id)}" aria-label="Move ${escapeHtml(place.name)} down"${position===orderedIds.length-1?' disabled':''}>↓</button></div>`:''}`;
        list.append(row);
      });
    };
    renderChoices();
    list.addEventListener('change',event=>{
      const input=event.target.closest('input[type="checkbox"]');if(!input)return;
      if(input.checked&&!orderedIds.includes(input.value))orderedIds.push(input.value);
      if(!input.checked)orderedIds=orderedIds.filter(placeId=>placeId!==input.value);
      renderChoices();
    });
    list.addEventListener('click',event=>{
      const button=event.target.closest('[data-outing-move]');if(!button)return;
      const index=orderedIds.indexOf(button.dataset.placeId),next=index+(button.dataset.outingMove==='up'?-1:1);
      if(index<0||next<0||next>=orderedIds.length)return;
      [orderedIds[index],orderedIds[next]]=[orderedIds[next],orderedIds[index]];
      renderChoices();
    });
    $('#generic-modal').classList.remove('hidden');
    $('#outing-form').addEventListener('submit',async event=>{
      event.preventDefault();outing.name=$('#outing-name').value.trim();
      outing.placeIds=orderedIds;outing.date=date.value;
      try{await writeRecord(OUTING_STORE,'put',outing);$('#generic-modal').classList.add('hidden');renderOutings();toast(msg('text151'));}
      catch(error){toast(`Could not save outing: ${error.message}`,true);}
    });
  }
  function safetyButton(parent,label,action){
    const button=document.createElement('button');
    button.className='safe-action';button.type='button';button.textContent=label;
    button.addEventListener('click',async event=>{
      event.stopPropagation();
      button.disabled=true;
      try{await action();}
      catch(error){toast(error.code==='23505'?'Dit is al verwerkt.':'Actie mislukt. Controleer je verbinding of neem contact op met Support.',true);}
      finally{button.disabled=false;}
    });
    parent.append(button);
  }
  function safetyActions(parent,subject,kind,item,label=''){
    if(!subject||!item||subject===state.socialUser?.id)return;
    const actions=document.createElement('div');
    actions.style.gridColumn='1/-1';
    safetyButton(actions,['place','post'].includes(kind)?msg('text158'):msg('text155'),async()=>{
      const reason=prompt('Wat is er aan de hand? Vermeld of het om een foto, plek, tekst of persoon gaat. Deel geen gevoelige gegevens.')?.trim();
      if(!reason)return;
      if(reason.length<3||reason.length>800)return toast('Gebruik 3 tot 800 tekens.',true);
      const {error}=await state.supabase.from('safety_reports').insert({subject,kind,item,reason});
      if(error)throw error;
      toast(msg('text160'));
    });
    safetyButton(actions,msg('text156'),async()=>{
      if(!confirm('Deze gebruiker blokkeren? De vriendschap stopt. Jullie kunnen elkaar niet meer benaderen. Andere kaartleden kunnen eerdere bijdragen nog zien.'))return;
      const {error}=await state.supabase.from('safety_blocks').insert({blocked:subject,label:String(label||'').slice(0,60)});
      if(error)throw error;
      location.reload();
    });
    parent.append(actions);
  }
  async function showBlocks(){
    const list=$('#blocked-list');
    list.textContent=msg('text161');
    const {data,error}=await state.supabase.from('safety_blocks').select('blocked,label');
    if(error){list.textContent=msg('text162');return;}
    list.textContent=data.length?'':msg('text163');
    for(const entry of data){
      const row=document.createElement('div');
      row.textContent=entry.label||'Account '+entry.blocked.slice(0,8);
      safetyButton(row,msg('text157'),async()=>{
        const {error}=await state.supabase.from('safety_blocks').delete().eq('blocked',entry.blocked);
        if(error)throw error;
        await showBlocks();
      });
      list.append(row);
    }
  }
  async function removeFeedPost(post){
    if(!confirm('Dit bericht en de gedeelde foto verwijderen? Je privéplek blijft bewaard.'))return;
    if(post.photo_path){
      const {error}=await state.supabase.storage.from('feed-photos').remove([post.photo_path]);
      if(error)throw error;
    }
    const {error}=await state.supabase.from('posts').delete().eq('id',post.id).select('id').single();
    if(error)throw error;
    await loadSocialFeed();
  }
  function bindPrivacy(){
    $('#open-account').onclick=()=>{switchPage('account');$('#back-account').focus();$('#page-account').scrollIntoView();};
    $('#back-account').onclick=()=>{switchPage('profile');$('#open-account').focus();$('#open-account').scrollIntoView({block:'center'});};
    $('#open-privacy').onclick=()=>{switchPage('settings');$('#page-settings').scrollIntoView();};
    $('#back-privacy').onclick=()=>{switchPage('profile');$('#open-privacy').scrollIntoView({block:'center'});};
    const dialog=$('#erase-dialog'),field=$('#erase-check'),submit=$('#confirm-erase'),result=$('#erase-result');
    $('#safe-visibility').onchange=event=>{
      $('#profile-visibility').value=event.target.value;
      $('#profile-visibility').dispatchEvent(new Event('change'));
    };
    $('#nearby-opt').onchange=event=>{
      savePreference(scopedKey('nearby-opt'),event.target.checked);
      if(event.target.checked)void locateUser().catch(error=>toast(error.message,true));
      if(!event.target.checked)stopLiveLocation();
    };
    $('#safe-blocks').onclick=showBlocks;
    $('#erase-profile').onclick=$('#erase-account').onclick=()=>{
      field.value='';submit.disabled=true;field.disabled=false;result.textContent='';dialog.showModal();
    };
    $('#cancel-erase').onclick=()=>dialog.close();
    field.oninput=()=>{submit.disabled=!['VERWIJDER','DELETE'].includes(field.value.trim().toUpperCase());};
    dialog.oncancel=event=>{if(field.disabled)event.preventDefault();};
    submit.onclick=async()=>{
      if(!verifiedId||!['VERWIJDER','DELETE'].includes(field.value.trim().toUpperCase())||field.disabled)return;
      const account=verifiedId,dbName=scopedKey(DB_NAME);
      submit.disabled=true;field.disabled=true;$('#cancel-erase').disabled=true;
      let deletionConfirmed=false;
      result.textContent=msg('text164');
      try{
        const {data,error}=await state.supabase.functions.invoke('delete-account',{body:{confirm:'DELETE',account}});
        if(error?.context?.status===403||error?.context?.status===401){
          result.textContent=msg('text165');return;
        }
        if(error){
          const response=error.context;
          if(response?.status===404){
            result.textContent='De verwijderdienst is nog niet gepubliceerd. Je account is niet verwijderd.';
            return;
          }
          if(response?.status===503){
            const details=await response.json().catch(()=>null);
            if(details?.result==='inventory'){
              result.textContent='De fotolijst kon niet worden gecontroleerd. Je account is niet verwijderd. Neem contact op met support.';
              return;
            }
          }
          throw error;
        }
        if(data?.result!=='deleted')throw Error();
        deletionConfirmed=true;
      }catch{
        result.textContent='Verwijdering niet bevestigd. Mogelijk zijn al foto’s verwijderd. Probeer opnieuw of neem contact op met Support.';return;
      }finally{
        field.value='';
        if(!deletionConfirmed){$('#cancel-erase').disabled=false;field.disabled=false;}
      }
      result.textContent=msg('text166');
      state.db?.close();
      try{
        for(const key of ['spotsave-profile','spotsave-friends','spotsave-tour-v2','nearby-opt','spotsave-account-visibility'])localStorage.removeItem(key+':'+account);
        await new Promise((resolve,reject)=>{
          const removal=indexedDB.deleteDatabase(dbName);
          removal.onsuccess=resolve;removal.onerror=reject;
          removal.onblocked=()=>{result.textContent='Sluit andere SpotSave-tabbladen om lokale gegevens te wissen.';};
        });
      }catch{alert('Je account is verwijderd. Wis ook de websitegegevens van dit apparaat.');}
      try{await state.supabase.auth.signOut({scope:'local'});}finally{location.replace(authRedirectUrl());}
    };
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        if(state.locationWatchId!==null)navigator.geolocation?.clearWatch(state.locationWatchId);
        state.locationWatchId=null;
        syncLocationControls();
        if(state.stream||state.cameraStage==='loading'||state.cameraStage==='countdown')hideCamera();
      }else if(readPreference('spotsave-live-location','off')==='on'){
        startLiveLocation(false);
      }
    });
  }

  function bindEvents() {
    bindPrivacy();
    $$('[data-page]').forEach(button=>button.addEventListener('click',()=>switchPage(button.dataset.page)));
    $('#save-location').addEventListener('click',()=>saveFlow());
    $('#home-save-location').addEventListener('click',()=>saveFlow(true));
    $('#home-primary-save').addEventListener('click',()=>saveFlow(true));
    $('#map-find-activities').addEventListener('click',()=>switchPage('discover'));
    $('#map-recenter').addEventListener('click',async()=>{try{await locateAndCenter();}catch(error){toast(error.message,true);}});
    $('#home-location-toggle').addEventListener('click',toggleLiveLocation);
    $('#profile-location-toggle').addEventListener('click',toggleLiveLocation);
    $('#map-live-location').addEventListener('click',toggleLiveLocation);
    $('#settings-location-toggle').addEventListener('click',toggleLiveLocation);
    $('#language-select').addEventListener('change',event=>{
      state.language=event.currentTarget.value==='nl'?'nl':'en';
      try{localStorage.setItem('spotsave-language',state.language);}
      catch(error){toast(`Could not save your language preference: ${error.message}`,true);}
      applyLanguage();
    });
    $('#profile-style').addEventListener('change',async event=>{
      const style=event.currentTarget.value;
      applyAppStyle(style);
      if(state.supabase&&state.socialUser){
        try{
          const {data,error}=await state.supabase.from('profiles').update({app_theme:style,updated_at:new Date().toISOString()}).eq('id',state.socialUser.id).select('id,username,display_name,account_visibility,app_theme').single();
          if(error&&/app_theme|column/i.test(error.message||'')){
            setProfileAccountStatus(state.language==='nl'?'Appstijl lokaal opgeslagen. Voer het nieuwste SQL-schema uit om deze instelling synchroniseren.':'App style saved locally. Run the latest SQL schema to sync this setting.',true);
            return;
          }
          if(error)throw error;
          state.socialProfile=data;
          setProfileAccountStatus(state.language==='nl'?'Appstijl opgeslagen.':'App style saved.');
        }catch(error){setProfileAccountStatus(`Could not save app style: ${error.message}`,true);}
      }
    });
    $('#profile-visibility').addEventListener('change',async event=>{
      const previousVisibility=state.accountVisibility;
      state.accountVisibility=event.currentTarget.value==='public'?'public':'private';

      syncSettingsControls();
      if(state.supabase&&state.socialUser){
        try{
          const {data,error}=await state.supabase.from('profiles').update({account_visibility:state.accountVisibility,updated_at:new Date().toISOString()}).eq('id',state.socialUser.id).select('id,username,display_name,account_visibility,app_theme').single();
          if(error)throw error;
          state.socialProfile=data;
          setProfileAccountStatus(state.language==='nl'?'Accountzichtbaarheid opgeslagen.':'Account visibility saved.');
          $('#privacy-status').textContent=msg('text167');
        }catch(error){state.accountVisibility=previousVisibility;syncSettingsControls();$('#privacy-status').textContent=msg('text168');setProfileAccountStatus(`Could not save account visibility: ${error.message}`,true);}
      }
    });
    $('#locate-button').addEventListener('click',async()=>{try{await locateAndCenter();}catch(error){toast(error.message,true);}});
    $('#map-reset').addEventListener('click',()=>{
      if(state.activeSharedMap){showActiveSharedMap();return;}
      if(state.map){
        const points=[...state.places,...state.discover,...state.events]
          .filter(place=>Number.isFinite(place.lat)&&Number.isFinite(place.lng))
          .map(place=>[place.lat,place.lng]);
        if(points.length)state.map.fitBounds(points,{padding:[55,55],maxZoom:14});
        else if(state.currentPosition)state.map.setView([state.currentPosition.lat,state.currentPosition.lng],14);
        else if(state.discoverCenter)state.map.setView([state.discoverCenter.lat,state.discoverCenter.lng],13);
        else state.map.setView([20,0],2);
      }
      state.selected=null;updateSelection();if(state.selectedMarker)state.selectedMarker.remove();
    });
    $('#place-search').addEventListener('input',event=>{window.clearTimeout(state.searchTimer);state.searchTimer=window.setTimeout(()=>searchPlaces(event.target.value),350);});
    $('#place-search').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();searchPlaces(event.currentTarget.value);}if(event.key==='Escape')$('#search-results').classList.add('hidden');});
    document.addEventListener('click',event=>{if(!event.target.closest('.search-wrap'))$('#search-results').classList.add('hidden');});
    $('#saved-search').addEventListener('input',renderPlaces);$('#category-filter').addEventListener('change',renderPlaces);
    $$('.view-toggle').forEach(button=>button.addEventListener('click',()=>{
      state.savedView=button.dataset.view;$$('.view-toggle').forEach(item=>item.classList.toggle('active',item===button));renderPlaces();
    }));
    $('#saved-grid').addEventListener('click',event=>{
      const edit=event.target.closest('[data-edit-saved]'),favorite=event.target.closest('[data-favorite]');
      if(edit){event.stopPropagation();editPlace(edit.dataset.editSaved);}
      else if(favorite){event.stopPropagation();toggleFavorite(favorite.dataset.favorite);}
    });
    $('#discover-categories').addEventListener('click',event=>{
      const button=event.target.closest('[data-kind]');if(!button)return;
      state.discoverKind=button.dataset.kind;state.discoverVisibleCount=48;
      cancelDiscoverSpin();
      $$('.filter-pill').forEach(item=>item.classList.toggle('active',item===button));
      state.smartPlan=[];state.smartPlanSaved=false;$('#smart-plan-status').textContent='';
      renderDiscover();
      if(state.discover.length||state.currentPosition||state.selected?.source==='search'||state.selected?.source==='map')void findDiscover(false,false,state.discoverKind);
    });
    $('#discover-views').addEventListener('click',event=>{
      const button=event.target.closest('[data-discover-view]');
      if(button)setDiscoverView(button.dataset.discoverView);
    });
    $('#discover-search-input').addEventListener('input',event=>{
      state.discoverSearchTerm=event.currentTarget.value;
      state.discoverVisibleCount=48;state.smartPlan=[];state.smartPlanSaved=false;$('#smart-plan-status').textContent='';renderDiscover();
    });
    $('#discover-interest-pills').addEventListener('click',event=>{
      const button=event.target.closest('[data-interest]');if(!button)return;
      const interest=button.dataset.interest;
      if(state.discoverInterests.has(interest))state.discoverInterests.delete(interest);
      else state.discoverInterests.add(interest);
      savePreference('spotsave-discover-interests',[...state.discoverInterests].join(','));
      state.discoverView='for-you';state.smartPlan=[];state.smartPlanSaved=false;$('#smart-plan-status').textContent='';renderDiscover();
    });
    $('#refresh-discover').addEventListener('click',()=>findDiscover(true,true));
    $('#build-smart-plan').addEventListener('click',buildSmartPlan);
    $('#save-smart-plan').addEventListener('click',()=>void saveSmartPlan());
    $('#share-smart-plan').addEventListener('click',()=>void shareSmartPlan());
    $('#smart-plan-friends').addEventListener('click',()=>switchPage('friends'));
    $('#spin-location-form').addEventListener('submit',event=>{
      event.preventDefault();
      void searchDiscoverArea($('#spin-location-input').value);
    });
    $('#spin-discover-button').addEventListener('click',()=>{void spinForDiscover();});
    $('#spin-result').addEventListener('click',event=>{
      const save=event.target.closest('[data-spin-save]'),map=event.target.closest('[data-spin-map]'),details=event.target.closest('[data-spin-details]');
      if(save){const place=findSpinCandidate(save.dataset.spinSave);if(place)saveDiscoveredPlace(place);}
      else if(map)showDiscoverOnMap(map.dataset.spinMap);
      else if(details)openDetail(details.dataset.spinDetails);
    });
    const changeDiscoveryRadius=value=>{
      const radius=Number(value);
      if(![5000,10000,25000,50000].includes(radius))return;
      state.discoveryRadiusPreference=radius;
      savePreference('spotsave-discovery-radius',radius);
      syncSettingsControls();
      if(state.page==='discover'||state.page==='map')findDiscover(true);
    };
    $('#distance-filter').addEventListener('change',event=>changeDiscoveryRadius(event.currentTarget.value));
    $('#settings-distance').addEventListener('change',event=>changeDiscoveryRadius(event.currentTarget.value));
    $('#profile-distance').addEventListener('change',event=>changeDiscoveryRadius(event.currentTarget.value));
    ['#settings-auto-refresh','#profile-auto-refresh'].forEach(selector=>$(selector).addEventListener('change',event=>{
      state.autoRefreshDiscover=event.currentTarget.checked;
      savePreference('spotsave-auto-refresh-discover',state.autoRefreshDiscover);
      syncSettingsControls();
    }));
    const setMapFollow=async enabled=>{
      state.followLocation=enabled;
      if(state.followLocation){
        try{await locateAndCenter();switchPage('map');}
        catch(error){state.followLocation=false;syncSettingsControls();toast(error.message,true);}
      }else syncSettingsControls();
    };
    ['#settings-follow-map','#profile-follow-map'].forEach(selector=>$(selector).addEventListener('change',event=>setMapFollow(event.currentTarget.checked)));
    const clearNearbyCache=()=>{
      state.discoverCache.clear();state.eventCache.clear();state.discoverLoadedAt=0;
      if(state.page==='discover'||state.page==='map')findDiscover(true);
      toast(state.language==='nl'?'Buurtresultaten worden vernieuwd.':'Nearby results will be refreshed.');
    };
    $('#settings-clear-cache').addEventListener('click',clearNearbyCache);
    $('#profile-clear-nearby').addEventListener('click',clearNearbyCache);
    $('#connect-social-account').addEventListener('click',openSocialAccess);
    $$('[data-connect-account]').forEach(button=>button.addEventListener('click',openSocialAccess));

    $('#invite-friend').addEventListener('click',inviteFriend);
    $('#share-app-link')?.addEventListener('click',inviteFriend);
    $('#edit-profile').addEventListener('click',profileEditor);
    $('#friend-form')?.addEventListener('submit',addFriend);
    $('#friends-list')?.addEventListener('click',event=>{
      const invite=event.target.closest('[data-friend-invite]');
      const sharePlaceButton=event.target.closest('[data-friend-place]');
      const remove=event.target.closest('[data-friend-remove]');
      if(invite){
        const friend=state.friends.find(item=>item.id===invite.dataset.friendInvite);
        shareWithFriend(friend);
      }else if(sharePlaceButton){
        const friend=state.friends.find(item=>item.id===sharePlaceButton.dataset.friendPlace);
        if(!state.places.length){toast(state.language==='nl'?'Sla eerst een plek op om die te delen.':'Save a place first so you can share it.',true);return;}
        shareWithFriend(friend,state.places[0]);
      }else if(remove){
        state.friends=state.friends.filter(item=>item.id!==remove.dataset.friendRemove);
        persistFriends();
      }
    });
    $('#feed-list').addEventListener('click',async event=>{
      const like=event.target.closest('[data-feed-like]'),details=event.target.closest('[data-feed-details]'),share=event.target.closest('[data-share-place]'),focus=event.target.closest('[data-feed-comment-focus]');
      if(like){
        const place=state.places.find(item=>item.id===like.dataset.feedLike);if(!place)return;
        place.feedLiked=!place.feedLiked;
        try{await writeRecord(PLACE_STORE,'put',place);renderFeed();}
        catch(error){toast(`Could not update this memory: ${error.message}`,true);}
      }else if(details)openDetail(details.dataset.feedDetails);
      else if(share)sharePlace(state.places.find(item=>item.id===share.dataset.sharePlace));
      else if(focus)$$('[data-comment-form]', $('#feed-list')).find(form=>form.dataset.commentForm===focus.dataset.feedCommentFocus)?.querySelector('input')?.focus();
    });
    $('#feed-list').addEventListener('submit',async event=>{
      const form=event.target.closest('[data-comment-form]');if(!form)return;
      event.preventDefault();
      const place=state.places.find(item=>item.id===form.dataset.commentForm),input=$('input[name="comment"]',form),text=input.value.trim();
      if(!place||!text)return;
      if(!Array.isArray(place.feedComments))place.feedComments=[];
      place.feedComments.push({name:state.socialProfile?.display_name||state.profile.name,text,createdAt:Date.now()});
      try{await writeRecord(PLACE_STORE,'put',place);renderFeed();}
      catch(error){place.feedComments.pop();toast(`Could not add your note: ${error.message}`,true);}
    });
    $('#discover-grid').addEventListener('click',event=>{
      const save=event.target.closest('[data-discover-save]'),details=event.target.closest('[data-discover-details]'),map=event.target.closest('[data-discover-map]'),more=event.target.closest('[data-discover-more]'),eventSave=event.target.closest('[data-event-save]'),friendMap=event.target.closest('[data-discover-friend-map]');
      if(save){const place=state.discover.find(item=>item.id===save.dataset.discoverSave);if(place)saveDiscoveredPlace(place);}
      else if(details)openDetail(details.dataset.discoverDetails);
      else if(map)showDiscoverOnMap(map.dataset.discoverMap);
      else if(eventSave){const selectedEvent=state.events.find(item=>item.id===eventSave.dataset.eventSave);if(selectedEvent)saveDiscoveredPlace(selectedEvent);}
      else if(friendMap)showFriendDiscoveryOnMap(friendMap.dataset.discoverFriendMap);
      else if(more){state.discoverVisibleCount+=48;renderDiscover();}
    });
    $('#events-grid').addEventListener('click',event=>{
      const details=event.target.closest('[data-event-details]'),map=event.target.closest('[data-event-map]'),save=event.target.closest('[data-event-save]');
      if(details)openDetail(details.dataset.eventDetails);
      else if(map)showEventOnMap(map.dataset.eventMap);
      else if(save){const selectedEvent=state.events.find(item=>item.id===save.dataset.eventSave);if(selectedEvent)saveDiscoveredPlace(selectedEvent);}
    });
    $('#events-toggle').addEventListener('click',()=>setEventPanelOpen(!state.eventPanelOpen));
    $('#auth-email-form').addEventListener('submit',async event=>{
      event.preventDefault();
      const signup=state.authMode==='signup';
      const name=$('#auth-name').value.trim();
      if(signup&&(!name||$('#auth-password').value!==$('#auth-confirm').value)){
        const nl=state.language==='nl';
        setAuthStatus(!name?(nl?'Vul je naam in.':'Enter your name.'):(nl?'Wachtwoorden komen niet overeen.':'Passwords do not match.'),true);
        $(name?'#auth-confirm':'#auth-name').focus();
        return;
      }
      const email=$('#auth-email').value.trim().toLowerCase();
      const button=$('#auth-email-form button[type="submit"]');button.disabled=true;
      setAuthStatus('');
      try {
        const password=$('#auth-password').value;
        if(!state.supabase)throw new Error('Account sign-in is not configured.');
        const emailEnabled=await authProviderEnabled('email');
        if(emailEnabled===false){
          throw new Error(state.language==='nl'
            ?'E-mailinloggen is in dit Supabase-project nog niet ingeschakeld. Zet Email aan in Authentication → Providers.'
            :'Email sign-in is not enabled for this Supabase project yet. Enable Email in Authentication → Providers.');
        }
        const captchaToken=await requestCaptcha();
        const result=signup
          ?await state.supabase.auth.signUp({email,password,options:{captchaToken,emailRedirectTo:authRedirectUrl(),data:{display_name:name}}})
          :await state.supabase.auth.signInWithPassword({email,password,options:{captchaToken}});
        if(result.error)throw result.error;
        if(signup&&!result.data.session){
          state.authMode='login';
          $('#auth-email-form').reset();
          $('#auth-email').value=email;
          document.querySelectorAll('.secret-field button[aria-pressed="true"]').forEach(eye=>eye.click());
          renderAuthMode();
          setAuthStatus(state.language==='nl'
            ?'Open de bevestigingslink in je e-mail. Als je daarna nog niet bent ingelogd, log hier in met je wachtwoord. Controleer ook je spammap.'
            :'Open the confirmation link in your email. If you are still signed out, sign in here with your password. Check your spam folder too.');
          $('#auth-status').scrollIntoView({block:'nearest'});
        }
        else setAuthStatus('');
      } catch(error) {
        const label=signup?t('auth.signupError'):t('auth.signinError');
        const messages=state.language==='nl'?{
          email_not_confirmed:'Bevestig eerst je e-mailadres via de link in je mailbox.',
          invalid_credentials:'Controleer je e-mailadres en wachtwoord.',
          over_email_send_rate_limit:'Er zijn te veel e-mails aangevraagd. Probeer het later opnieuw.',
          signup_disabled:'Registratie staat uit in Supabase.'
        }:{};
        setAuthStatus(label+' '+(messages[error.code]||authProtectionMessage(error)),true);
        $('#auth-status').scrollIntoView({block:'nearest'});
      }
      finally {button.disabled=false;}
    });
      $$('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>{
        state.authMode=button.dataset.authMode;
        reveal($('#auth-credentials-panel'));
        $('#auth-confirm').value='';
        $('#auth-password').value='';
        $$('.secret-field button[aria-pressed="true"]').forEach(eye=>eye.click());
        state.authResetOpen=false;
        setAuthStatus('');
        renderAuthMode();
      }));
      $('#auth-google').addEventListener('click',async()=>{
        const button=$('#auth-google');button.disabled=true;setAuthStatus('');
        try{
          if(!state.supabase)throw new Error('Google sign-in is not configured.');
          const googleEnabled=await authProviderEnabled('google');
          if(googleEnabled===false){
            throw new Error(state.language==='nl'
              ?'Google is in dit Supabase-project nog niet ingeschakeld. Stel het providersecret in Supabase en Google Cloud in.'
              :'Google is not enabled for this Supabase project yet. Configure the provider in Supabase and Google Cloud.');
          }
          const {error}=await state.supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:authRedirectUrl()}});
          if(error)throw error;
        }catch(error){setAuthStatus(`${t('auth.googleError')} ${error.message}`,true);button.disabled=false;}
      });
      $('#auth-forgot-link').addEventListener('click',()=>{
        state.authResetOpen=true;
        $('#auth-reset-email').value=$('#auth-email').value;
        setAuthStatus('');
        renderAuthMode();
        $('#auth-reset-email').focus();
      });
      $('#auth-reset-back').addEventListener('click',()=>{
        state.authResetOpen=false;setAuthStatus('');renderAuthMode();
      });
      $('#auth-reset-form').addEventListener('submit',async event=>{
        event.preventDefault();
        const button=$('#auth-reset-form button[type="submit"]');button.disabled=true;setAuthStatus('');
        try{
          if(!state.supabase)throw new Error('Password recovery is not configured.');
          const emailEnabled=await authProviderEnabled('email');
          if(emailEnabled===false){
            throw new Error(state.language==='nl'
              ?'E-mailwachtwoordherstel is nog niet beschikbaar. Zet Email aan in Supabase Authentication → Providers.'
              :'Email password recovery is not available yet. Enable Email in Supabase Authentication → Providers.');
          }
          const email=$('#auth-reset-email').value.trim().toLowerCase();
          const {error}=await state.supabase.auth.resetPasswordForEmail(email,{captchaToken:await requestCaptcha(),redirectTo:authRedirectUrl()});
          if(error)throw error;
          setAuthStatus(t('auth.resetSent'));
        }catch(error){setAuthStatus(`${t('auth.resetError')} ${authProtectionMessage(error)}`,true);}
        finally{button.disabled=false;}
      });
      $('#auth-recovery-form').addEventListener('submit',async event=>{
        event.preventDefault();
        const button=$('#auth-recovery-form button[type="submit"]');button.disabled=true;setAuthStatus('');
        try{
          if(!state.supabase||!state.socialUser)throw new Error('The password recovery session has expired. Request a new reset link.');
          const password=$('#auth-new-password').value;
          const {error}=await state.supabase.auth.updateUser({password});
          if(error)throw error;
          state.authRecoveryMode=false;$('#auth-new-password').value='';setAuthStatus('Your password has been updated.');
          renderAuthGate();
        }catch(error){setAuthStatus(`${t('auth.passwordError')} ${error.message}`,true);}
        finally{button.disabled=false;}
      });
    ['#social-sign-out','#auth-sign-out'].forEach(selector=>$(selector).addEventListener('click',async()=>{
      if(!state.supabase)return;
      const {error}=await state.supabase.auth.signOut();
      if(error){setSocialStatus(`Could not sign out: ${error.message}`,true);setAuthStatus(`Could not sign out: ${error.message}`,true);toast(`Could not sign out: ${error.message}`,true);}
    }));
    $('#social-profile-form').addEventListener('submit',saveSocialProfile);
    $('#auth-profile-form').addEventListener('submit',saveSocialProfile);
    $('#refresh-requests').onclick=refreshRequests;
    $('#friend-visibility').onclick=()=>{
      switchPage('profile');
      $('#profile-visibility').scrollIntoView({block:'center'});
      $('#profile-visibility').focus({preventScroll:true});
    };
    $('#social-search-form').addEventListener('submit',searchSocialUser);
    $('#social-account').addEventListener('click',handleSocialClick);
    $('#social-feed').addEventListener('submit',event=>{
      const form=event.target.closest('[data-social-comment]');
      if(form)void addSocialComment(event,form);
    });
    $('#social-share-place').addEventListener('click',shareLatestSavedPlace);
    $('#social-refresh-feed').addEventListener('click',async()=>{
      try{await loadSocialFeed();setSocialStatus(msg('text171'));}
      catch(error){setSocialStatus(`Could not refresh the feed: ${error.message}`,true);}
    });
    $('#shared-map-create-form').addEventListener('submit',createSharedMap);
    $('#shared-map-list').addEventListener('click',handleSharedMapListClick);
    $('#shared-maps-refresh').addEventListener('click',refreshSharedMaps);
    $('#shared-map-invite-form').addEventListener('submit',addSharedMapMember);
    $('#shared-map-place-form').addEventListener('submit',addSavedPlaceToSharedMap);
    $('#open-ideas').onclick=()=>openMapChat(state.activeSharedMap.id);
    $('#manage-chat-profile').onclick=()=>chatPreferences().catch(showProblem);

    $('#shared-map-detail').addEventListener('click',handleSharedMapDetailClick);
    $('#shared-map-delete').onclick=confirmMapDeletion;
    $('#shared-map-detail-close').addEventListener('click',closeSharedView);
    $('#chat-filter').oninput=renderChats;
    $('#chat-filter').setAttribute('aria-label',msg('findChat'));
    $('#find-person').onclick=()=>revealFriendForm(true);
    $('#make-map').onclick=()=>revealFriendForm(false);
    $('#friends-back').onclick=()=>friendScreen('list');
    $('#chat-camera').onclick=photoComposer;
    $('#jump-chat').onclick=jumpToNewest;
    const transcript=$('#social-messages');
    if(window.ResizeObserver)new ResizeObserver(()=>{
      if(state.socialChatFriend?.pinned)jumpToNewest();
    }).observe(transcript);
    $('#social-messages').addEventListener('load',event=>{
      if(event.target.tagName==='IMG'&&state.socialChatFriend?.pinned)jumpToNewest();
    },true);
    window.visualViewport?.addEventListener('resize',fitConversation);
    window.visualViewport?.addEventListener('scroll',fitConversation);
    window.addEventListener('resize',fitConversation);
    $('#social-message-input').addEventListener('focus',()=>{if(atChatEnd())requestAnimationFrame(jumpToNewest);});
    $('#social-messages').onscroll=event=>{
      const list=event.target,c=state.socialChatFriend;
      if(c&&c.listHeight===list.clientHeight)c.pinned=atChatEnd();
      if(c)c.listHeight=list.clientHeight;
      $('#jump-chat').hidden=atChatEnd();
      if(c?.visibleItems&&list.scrollHeight-list.scrollTop-list.clientHeight<20)void markChatRead(c,c.visibleItems).catch(showProblem);
    };
    $('#map-switch').addEventListener('change',async event=>{
      const id=event.target.value;
      if(!id){
        closeSharedView();
        if(state.currentPosition)state.map?.setView([state.currentPosition.lat,state.currentPosition.lng],14);
        else focusMapOnNearbyPlaces();
        return;
      }
      if(await openSharedMap(id)&&state.page==='map')showActiveSharedMap();
    });
    $('#shared-map-open-map').addEventListener('click',showActiveSharedMap);
    $('#map-add-shared-place').addEventListener('click',openAddSelectedSharedPlace);
    $('#map-send-point').onclick=()=>{if(clickedMapPlace&&clickedMapPlace===state.selected)quickShare(clickedMapPlace);};
    $('#social-message-form').addEventListener('submit',sendSocialMessage);
    $('#social-refresh-messages').addEventListener('click',loadSocialMessages);
    $('#social-close-chat').addEventListener('click',closeChat);
    $('#create-outing').addEventListener('click',createOuting);$('#create-outing-empty').addEventListener('click',createOuting);
    $('#outings-list').addEventListener('click',event=>{const button=event.target.closest('[data-edit-outing]');if(button)editOuting(button.dataset.editOuting);});
    $('#camera-cancel').addEventListener('click',hideCamera);$('#camera-flip').addEventListener('click',flipCamera);
    $('#capture-button').addEventListener('click',runCountdown);$('#retake-photo').addEventListener('click',openCamera);
    $('#confirm-save').addEventListener('click',()=>persistSelected(true));$('#save-no-photo').addEventListener('click',()=>persistSelected(false));
    $('#photo-upload').addEventListener('change',event=>uploadPhoto(event.target.files[0]));
    $('#settings-locate').addEventListener('click',async()=>{try{await locateAndCenter();switchPage('map');toast(state.language==='nl'?'Je locatie is bijgewerkt.':'Your location is ready.');}catch(error){toast(error.message,true);}});
    $('#delete-all').addEventListener('click',()=>{
      $('#generic-content').innerHTML='<h2 class="form-title" id="generic-title">'+msg('text141')+'</h2><p class="form-intro">'+msg('text142')+'</p><div class="form-actions"><button class="button button-secondary" data-close="generic-modal">'+msg('text97')+'</button><button class="button button-danger-outline" id="confirm-delete-all">'+msg('text143')+'</button></div>';
      $('#generic-modal').classList.remove('hidden');
      $('#confirm-delete-all').addEventListener('click',async()=>{
        try{
          const tx=state.db.transaction([PLACE_STORE,OUTING_STORE,'collections'],'readwrite');tx.objectStore('collections').clear();tx.objectStore(PLACE_STORE).clear();tx.objectStore(OUTING_STORE).clear();
          await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
          library.collections=[];library.selected.clear();state.places=[];state.outings=[];renderExpansion();$('#generic-modal').classList.add('hidden');renderPlaces();renderOutings();renderMapMarkers();toast(state.language==='nl'?'Lokale verzameling gewist.':'Local library deleted.');
        }catch(error){toast(`Could not delete your data: ${error.message}`,true);}
      });
    });
    document.addEventListener('click',event=>{
      const close=event.target.closest('[data-close],.dialog-close');
      if(close){const id=close.dataset.close||close.closest('.modal')?.id;if(id)$('#'+id).classList.add('hidden');}
      const modal=event.target.classList.contains('modal')?event.target:null;
      if(modal&&modal.id!=='camera-modal')modal.classList.add('hidden');
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        if($('dialog[open]'))return;
        if(state.socialChatFriend){closeChat();return;}
        if(!$('#camera-modal').classList.contains('hidden'))hideCamera();
        else $$('.modal').forEach(modal=>modal.classList.add('hidden'));
      }
    });
  }
  async function preloadNearbyPlaces() {
    if(!navigator.geolocation||!navigator.permissions?.query)return;
    try{
      const permission=await navigator.permissions.query({name:'geolocation'});
      if(permission.state!=='granted'||document.hidden||!$('#nearby-opt').checked)return;
      if(state.selected||state.discoverController||state.spinLocationController||state.discoverLoadedAt)return;
      await findDiscover();
    }catch(error){
      console.info('Nearby preload unavailable:',error.message);
    }
  }
  function bindMobileViewport(){
    const viewport=window.visualViewport;
    if(!viewport||!matchMedia('(pointer:coarse)').matches)return;
    let pending=0;
    function update(){
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>{
        const field=document.activeElement;
        const editing=field?.matches('input,textarea')&&viewport.scale===1&&viewport.height<window.innerHeight-110;
        document.body.classList.toggle('editing',Boolean(editing));
        if(!editing)return;
        document.body.style.setProperty('--visual-top',viewport.offsetTop+'px');
        document.body.style.setProperty('--visual-height',viewport.height+'px');
        if(field.id==='social-message-input')return;
        const bounds=field.getBoundingClientRect();
        if(bounds.top<viewport.offsetTop||bounds.bottom>viewport.offsetTop+viewport.height)field.scrollIntoView({block:'center'});
      });
    }
    viewport.addEventListener('resize',update);
    viewport.addEventListener('scroll',update);
    document.addEventListener('focusin',update);
    document.addEventListener('focusout',update);
  }
  async function init() {
    bindMobileViewport();
    applyDisplayMode(readPreference('spotsave-display-mode','dark'));
    document.querySelectorAll('[data-display-mode]').forEach(select=>select.addEventListener('change',()=>{
      applyDisplayMode(select.value);
      savePreference('spotsave-display-mode',select.value);
    }));
    bindExpansion();bindWelcome();bindEvents();applyAppStyle(state.profile.appStyle||state.appStyle);switchPage('home');applyLanguage();
    const eventTimeTimer=window.setInterval(()=>{
      const hadEvents=state.events.length>0;
      pruneExpiredEvents();
      if(state.page==='discover'){
        if(state.discoverView==='now')renderDiscover();
        if(hadEvents)renderEvents(state.eventStatusMessage);
      }
      if(state.map)renderMapMarkers();
    },60000);
    await initSocial();
    if(readPreference('spotsave-live-location','off')==='on')startLiveLocation(false);
    updateSelection();
    renderFriends();
    window.addEventListener('beforeunload',()=>{
      window.clearInterval(eventTimeTimer);
      if(state.locationWatchId!==null)navigator.geolocation?.clearWatch(state.locationWatchId);
      stopCamera();
    });
  }
  // Personal workspace
  // Library, home and social controls. Stored media stays in the account's encrypted database.
  const library={collections:[],selected:new Set(),limit:24,feedLimit:20,hidden:[],prefs:{requests:true,activity:true,share_feed:true,muted:[]},notices:[],ready:false};
  const msg=key=>t('extra.'+key);
  const el=(tag,cls,label)=>{
    const node=document.createElement(tag);node.className=cls||'';
    if(label!=null)node.textContent=label;
    return node;
  };
  function action(label,fn,cls='ss-action'){
    const b=el('button',cls,label);b.type='button';
    b.onclick=async event=>{
      event.preventDefault();event.stopPropagation();
      if(b.disabled)return;
      b.disabled=true;
      try{await fn(b);}catch(error){showProblem(error);}
      finally{b.disabled=false;}
    };
    return b;
  }
  function schemaError(e){return ['42703','42P01','42883','PGRST200','PGRST202','PGRST204','PGRST205'].includes(e?.code);}
  function problemText(error){
    const code=String(error?.code||'');
    const key=schemaError(error)?'chatSetup':code==='23505'?'duplicate':code==='42501'?'denied':code==='23514'?'contentRejected':!navigator.onLine?'offline':'chatFailed';
    return msg(key)+(/^[A-Z0-9]{5,10}$/.test(code)?' ('+code+')':'');
  }
  function showProblem(error){
    const text=problemText(error);
    const box=$('#ss-dialog[open] .ss-status');
    if(box)box.textContent=text;else toast(text,true);
  }
  const checked=async promise=>{const {data,error}=await promise;if(error)throw error;return data;};
  function field(label,control){
    const row=el('label','ss-field');row.append(el('span','',label),control);return row;
  }
  function input(type='text',value=''){
    const i=el('input');i.type=type;if(type==='checkbox')i.checked=!!value;else i.value=value;return i;
  }
  function options(values,choose){
    const select=el('select');
    for(const [key,name] of values)select.add(new Option(name,key));
    select.onchange=()=>Promise.resolve(choose(select.value)).catch(showProblem);
    return select;
  }
  function sheet(title){
    const d=$('#ss-dialog');revokeImages(d);
    const top=el('div','ss-head'),content=el('div','ss-stack'),status=el('p','ss-status');
    status.setAttribute('role','status');
    top.append(el('h3','',title),action(msg('close'),()=>d.close()));
    d.replaceChildren(top,status,content);d.setAttribute('aria-label',title);
    if(!d.open)d.showModal();
    d.scrollTop=0;return content;
  }
  const closeSheet=()=>$('#ss-dialog').close();
  const localImage=file=>new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
  });
  const imageField=()=>{const f=input('file');f.accept='image/*';return f;};
  function renderLibraryTools(){
    const host=$('#library-tools'),current=$('#by-album')?.value||'';
    const group=options([['',msg('collections')],...library.collections.map(c=>[c.id,c.name])],()=>{library.limit=24;renderPlaces();});
    group.id='by-album';group.setAttribute('aria-label',msg('collections'));
    if(library.collections.some(c=>c.id===current))group.value=current;
    const sort=options(['newest','oldest','alpha','distance'].map(k=>[k,msg(k)]),async key=>{
      if(key==='distance'&&!state.currentPosition){
        try{await locateUser();}catch(e){sort.value='newest';throw e;}
      }
      library.limit=24;renderPlaces();
    });
    sort.id='ss-sort';sort.value=$('#ss-sort')?.value||'newest';sort.setAttribute('aria-label',msg('sort'));
    const fav=input('checkbox',$('#only-faves')?.checked);fav.id='only-faves';fav.onchange=()=>{library.limit=24;renderPlaces();};
    host.replaceChildren(group,sort,field('♥ '+msg('favorites'),fav),action('+ '+msg('collection'),()=>collectionEditor()),action(msg('edit'),()=>{
      const c=library.collections.find(c=>c.id===group.value);
      if(c)collectionEditor(c);else collectionList();
    }));
    renderSelection();
  }
  function libraryFilter(places){
    const selected=library.collections.find(c=>c.id===$('#by-album')?.value);
    const sort=$('#ss-sort')?.value;
    const filtered=places.filter(p=>(!$('#only-faves')?.checked||p.favorite)&&(!selected||selected.ids.includes(p.id)));
    if(sort==='oldest')filtered.reverse();
    if(sort==='alpha')filtered.sort((a,b)=>a.name.localeCompare(b.name,state.language));
    if(sort==='distance'&&state.currentPosition)filtered.sort((a,b)=>distance(state.currentPosition,a)-distance(state.currentPosition,b));
    return filtered;
  }
  function collectionList(){
    const body=sheet(msg('collections'));
    body.append(action('+ '+msg('collection'),()=>collectionEditor()));
    for(const c of library.collections)body.append(action(c.name,()=>collectionEditor(c)));
  }
  function openCollection(c){
    closeSheet();switchPage('saved');$('#by-album').value=c.id;$('#only-faves').checked=false;
    $('#saved-search').value='';$('#category-filter').value='';library.limit=24;renderPlaces();
  }
  function collectionEditor(c,add=[]){
    const body=sheet(msg('collection')),name=input('text',c?.name||''),desc=el('textarea'),cover=imageField();
    desc.value=c?.description||'';desc.maxLength=500;name.maxLength=80;
    const clear=input('checkbox'),ids=new Set([...(c?.ids||[]),...add]);
    body.append(field(msg('name'),name),field(msg('description'),desc),field(msg('cover'),cover));
    if(c?.photo)body.append(field(msg('removeCover'),clear));
    const list=el('div','ss-list');
    for(const p of state.places){
      const choice=input('checkbox',ids.has(p.id));
      choice.onchange=()=>choice.checked?ids.add(p.id):ids.delete(p.id);
      list.append(field(p.name,choice));
    }
    body.append(list,action(msg('save'),async()=>{
      if(!name.value.trim()){name.focus();return;}
      const photo=cover.files[0]?await prepareSharedPhoto(cover.files[0]):clear.checked?null:c?.photo||null;
      const next={id:c?.id||crypto.randomUUID(),ids:[...ids],name:name.value.trim(),description:desc.value.trim(),photo};
      await writeRecord('collections','put',next);
      library.collections=[next,...library.collections.filter(item=>item.id!==next.id)];
      library.selected.clear();closeSheet();renderLibraryTools();renderPlaces();renderHome();
    },'ss-action primary'));
    if(c)body.append(action(msg('deleteCollection'),async()=>{
      if(!confirm(msg('keepPlaces')))return;
      await request('collections','readwrite',store=>store.delete(c.id));
      library.collections=library.collections.filter(item=>item!==c);
      closeSheet();renderLibraryTools();renderPlaces();renderHome();
    }));
  }
  function assignCollections(places){
    const body=sheet(msg('collections')),ids=places.map(p=>p.id);
    body.append(action('+ '+msg('collection'),()=>collectionEditor(null,ids)));
    for(const c of library.collections){
      const remove=ids.every(id=>c.ids.includes(id));
      body.append(action((remove?'− ':'+ ')+c.name,async()=>{
        const next={...c,ids:remove?c.ids.filter(id=>!ids.includes(id)):[...new Set([...c.ids,...ids])]};
        await writeRecord('collections','put',next);Object.assign(c,next);renderPlaces();renderHome();assignCollections(places);
      }));
    }
  }
  async function deleteSelection(places){
    if(!confirm(msg('deleteMany')+' ('+places.length+')'))return;
    const ids=new Set(places.map(p=>p.id));
    const groups=library.collections.map(c=>({...c,ids:c.ids.filter(id=>!ids.has(id))}));
    const outings=state.outings.map(o=>({...o,placeIds:o.placeIds.filter(id=>!ids.has(id))}));
    const rows=await Promise.all([...groups.map(c=>sealRecord('collections',c)),...outings.map(o=>sealRecord(OUTING_STORE,o))]);
    await new Promise((ok,fail)=>{
      const tx=state.db.transaction([PLACE_STORE,OUTING_STORE,'collections'],'readwrite');
      tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);
      ids.forEach(id=>tx.objectStore(PLACE_STORE).delete(id));
      rows.forEach((row,i)=>tx.objectStore(i<groups.length?'collections':OUTING_STORE).put(row));
    });
    library.collections=groups;state.outings=outings;state.places=state.places.filter(p=>!ids.has(p.id));
    library.selected.clear();renderPlaces();renderOutings();renderMapMarkers();renderHome();
  }
  function renderSelection(){
    const items=state.places.filter(p=>library.selected.has(p.id)),host=$('#selected-tools');host.replaceChildren();
    if(items.length)host.append(el('strong','',items.length+' '+msg('selected')),action(msg('collections'),()=>assignCollections(items)),action(msg('outing'),()=>chooseOuting(items)),action(msg('send'),()=>sendPlaces(items)),action(msg('delete'),()=>deleteSelection(items)),action(msg('clear'),()=>{library.selected.clear();renderPlaces();}));
  }
  function savedActions(card,p){
    const row=el('div','ss-tools');
    row.onclick=e=>e.stopPropagation();
    const select=input('checkbox',library.selected.has(p.id));
    select.onchange=()=>{if(select.checked)library.selected.add(p.id);else library.selected.delete(p.id);renderSelection();};
    row.append(field(msg('select'),select),action(msg('organise'),()=>placeMenu(p)));
    card.append(row);
  }
  function placeMenu(p){
    const body=sheet(p.name);
    body.append(action(msg('collections'),()=>assignCollections([p])),action(msg('outing'),()=>chooseOuting([p])),action(msg('send'),()=>sendPlaces([p])));
    const file=imageField();file.multiple=true;
    const gallery=el('div','ss-gallery');
    async function update(photos){
      await writeRecord(PLACE_STORE,'put',{...p,extraPhotos:photos});p.extraPhotos=photos;
      placeMenu(p);renderPlaces();
    }
    (p.extraPhotos||[]).forEach((photo,i)=>{
      const item=el('div'),image=el('img');image.src=photo;image.alt=p.name;
      item.append(image,action(msg('delete'),()=>confirm(msg('deletePhoto'))&&update(p.extraPhotos.filter((_,j)=>i!==j))));gallery.append(item);
    });
    body.append(field(msg('addPhotos'),file),gallery,action(msg('savePhotos'),async()=>{
      if(!file.files.length){file.click();return;}
      const photos=[...(p.extraPhotos||[])];
      for(const blob of file.files)photos.push(await localImage(await prepareSharedPhoto(blob)));
      await update(photos);
    }));
  }
  function fromPost(p){
    return {id:'post-'+p.id,name:p.place_name,address:p.place_address||'',lat:p.latitude,lng:p.longitude,note:p.caption||'',category:msg('shared'),imageUrl:p.photoUrl||'',social:true};
  }
  async function keepPlace(place){
    const old=state.places.find(p=>p.id===place.id||p.originId===place.id);
    if(old)return old;
    let photo=null;
    if(place.social&&place.imageUrl){
      const response=await fetch(place.imageUrl);
      if(!response.ok)throw Error();
      photo=await prepareSharedPhoto(await response.blob());
    }
    const p={id:crypto.randomUUID(),originId:place.id,lat:Number(place.lat),lng:Number(place.lng),name:place.name,address:place.address||'',category:place.category||'Other',note:place.note||'',photo,imageUrl:place.social?'':safeExternalUrl(place.imageUrl),photoCreditUrl:place.imageCreditUrl||'',createdAt:Date.now(),favorite:false};
    await writeRecord(PLACE_STORE,'add',p);state.places.unshift(p);renderPlaces();renderMapMarkers();return p;
  }
  function chooseOuting(places){
    const body=sheet(msg('outing'));
    const add=async o=>{
      const ids=new Set(o?.placeIds||[]);
      for(const p of places)ids.add((await keepPlace(p)).id);
      const next={...(o||{name:msg('plan'),id:crypto.randomUUID(),createdAt:Date.now()}),placeIds:[...ids]};
      await writeRecord(OUTING_STORE,'put',next);
      if(o)Object.assign(o,next);else state.outings.unshift(next);
      closeSheet();renderOutings();renderHome();editOuting(next.id);
    };
    body.append(el('p','',msg('alsoSave')),action('+ '+msg('outing'),()=>add(null)));
    for(const o of state.outings)body.append(action(o.name,()=>add(o)));
  }
  function pageTo(page){closeSheet();switchPage(page);window.scrollTo(0,0);}
  function openFriends(){if(state.socialChatFriend)closeChat();pageTo('friends');}
  function showFriendsFeed(){
    openFriends();
    const feed=$('.friend-feed');feed.hidden=false;feed.open=true;
    feed.ontoggle=()=>{if(!feed.open)feed.hidden=true;};
    feed.scrollIntoView({block:'start'});
  }
  function miniCard(p,subtitle,fn){
    const card=el('article','ss-mini'),open=action('',fn,'ss-open'),image=p.photo?URL.createObjectURL(p.photo):safeExternalUrl(p.imageUrl);
    if(image){
      const img=el('img');img.src=image;img.loading='lazy';img.alt='';img.referrerPolicy='no-referrer';
      img.onerror=()=>img.remove();open.append(img);
    }
    const label=el('span','ss-copy');label.append(el('strong','',p.name),el('small','',subtitle));
    open.append(label);card.append(open);return card;
  }
  function homeSection(title,link,fn,empty){
    const block=el('section','ss-section'),head=el('div','ss-head'),row=el('div','ss-rail');
    head.append(el('h3','',msg(title)),action(msg(link)+' ›',fn));
    block.append(head,row);$('#home-sections').append(block);
    if(empty)row.append(el('p','ss-empty',empty));return row;
  }
  function renderHome(){
    if(!$('#home-sections')||state.page!=='home')return;
    const host=$('#home-sections');revokeImages(host);host.replaceChildren();
    const name=state.socialProfile?.username||state.socialProfile?.display_name||state.profile.name;
    $('#ss-greeting').textContent=msg('hi')+', '+name;
    renderProfileAvatar($('#ss-avatar'),name);
    const recent=homeSection('recent','all',()=>pageTo('saved'),!state.places.length&&msg('emptyRecent'));
    for(const p of state.places.slice(0,5)){
      const card=miniCard(p,p.category||p.address,()=>openDetail(p.id));
      const star=action(p.favorite?'♥':'♡',()=>toggleFavorite(p.id),'ss-heart');
      star.setAttribute('aria-label',msg('favorites'));star.setAttribute('aria-pressed',String(!!p.favorite));
      card.append(star);recent.append(card);
    }

    const posts=state.socialPosts.filter(p=>!p.direct_to&&p.author_id!==verifiedId).slice(0,4);
    const social=homeSection('friends','all',()=>showFriendsFeed(),!posts.length&&msg('emptyFriends'));
    for(const post of posts)social.append(miniCard(fromPost(post),(post.author?.display_name||msg('friends'))+' · ♥ '+post.likes.length+' · '+post.comments.length+' '+msg('comments'),()=>visitPost(post.id)));

  }
  function localDay(){
    const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  }
  function hoursMatch(p){
    const mode=$('#ss-hours')?.value;
    if(!mode||mode==='any')return true;
    const hours=p.openingHours?.trim();
    if(!hours)return false;
    if(mode==='known'||hours==='24/7')return true;
    // Evaluate simple OSM hours only. Complex holiday rules are unknown.
    const now=new Date(),day=now.getDay(),minutes=now.getHours()*60+now.getMinutes();
    const days=['Su','Mo','Tu','We','Th','Fr','Sa'];
    let open=false;
    for(const rule of hours.split(';')){
      const m=rule.trim().match(/^(?:(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?\s+)?(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
      if(!m)return false;
      const start=+m[3]*60 + +m[4],end=+m[5]*60 + +m[6];
      if(start>=end||end>1440||+m[4]>59||+m[6]>59)return false;
      if(m[1]&&(day-days.indexOf(m[1])+7)%7>(days.indexOf(m[2]||m[1])-days.indexOf(m[1])+7)%7)continue;
      if(minutes>=start&&minutes<end)open=true;
    }
    return open;
  }
  function passesFilters(p){
    const center=state.discoverCenter||state.currentPosition;
    const max=Number($('#ss-range')?.value);
    return (!max||!center||distance(center,p)<=max)&&hoursMatch(p)&&(!$('#ss-interests')?.checked||state.discoverInterests.has(p.kind));
  }
  function socialActions(card,post){
    card.dataset.post=post.id;
    const tools=el('div','ss-tools');
    tools.append(action('♥ '+post.likes.length,()=>{
      const body=sheet(msg('likes'));
      if(!post.likes.length)body.append(el('p','',msg('noLikes')));
      post.likes.forEach(l=>body.append(el('p','',l.user_id===verifiedId?msg('me'):l.profile?.display_name||msg('private'))));
    }),action(msg('save'),async()=>{await keepPlace(fromPost(post));toast(msg('saved'));}),action(msg('outing'),()=>chooseOuting([fromPost(post)])));
    card.append(tools);
    $$('.social-post-comment',card).forEach((row,i)=>{
      const c=post.comments[i];row.dataset.comment=c.id;
      const parent=post.comments.find(item=>item.id===c.parent_id);
      if(parent)row.prepend(el('small','ss-reply','↳ '+parent.body.slice(0,80)));
      const write=async edit=>{
        const body=prompt(msg(edit?'edit':'reply'),edit?c.body:'')?.trim();
        if(!body)return;
        if(body.length>1000)return toast(msg('tooLong'),true);
        const table=state.supabase.from('post_comments');
        if(edit)await checked(table.update({body}).eq('id',c.id).select('id').single());
        else await checked(table.insert({body,author_id:verifiedId,post_id:post.id,parent_id:c.id}));
        await loadSocialFeed();
      };
      row.append(action(msg('reply'),()=>write(false)));
      if(c.author_id===verifiedId)row.append(action(msg('edit'),()=>write(true)),action(msg('delete'),async()=>{
        if(!confirm(msg('deleteComment')))return;
        await checked(state.supabase.from('post_comments').delete().eq('id',c.id).select('id').single());await loadSocialFeed();
      }));
    });
  }
  function sendSpotButton(place){
    return action(msg('sendSpot'),()=>quickShare(place),'button button-secondary send-spot');
  }
  function quickShare(source){
    const user=verifiedId;
    if(!source||!user||user!==state.socialUser?.id)return toast(msg('unavailable'),true);
    // Freeze the selected point. Never copy a note, private photo or signed URL.
    const {lat,lng}=source;
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return toast(msg('unavailable'),true);
    const address=String(source.address===msg('text179')?'':source.address||'').trim().slice(0,300);
    const body=sheet(msg('sendSpot')),name=input('text',String(source.name||t('trip.tapName')).trim().slice(0,160));
    name.maxLength=160;name.required=true;
    const coordinates=lat.toFixed(5)+', '+lng.toFixed(5);
    const details=el('small','point-summary',[address,coordinates].filter(Boolean).join(' · '));
    const list=el('div','recipient-list'),hint=el('small','point-notice',msg('pointOnly'));
    const destinations=[
      ...state.socialFriends.map(({profile:p})=>({id:p.id,name:p.display_name||p.username,info:'@'+p.username,group:false})),
      ...state.sharedMaps.map(m=>({id:m.id,name:m.name,info:msg('groupChat')+' · '+m.members.length,group:true}))
    ];
    destinations.sort((a,b)=>{
      const time=x=>Date.parse(conversations.latest.get(threadKey(x.group,x.id))?.last_at)||0;
      return time(b)-time(a);
    });
    let selected,busy=false;
    const submit=action(msg('send'),async()=>{
      if(!selected||busy)return;
      if(!name.value.trim()){name.focus();return;}
      const target=selected,point={name:name.value.trim(),address,lat,lng};
      if(user!==verifiedId||user!==state.socialUser?.id)throw Error();
      const map=target.group&&state.sharedMaps.find(m=>m.id===target.id);
      if(target.group?!map:!state.socialFriends.some(f=>f.profile.id===target.id)){
        $('#ss-dialog .ss-status').textContent=msg('unavailable');return;
      }
      busy=true;name.disabled=true;list.inert=true;
      try{
        if(map){
          if(!await addSharedMapPlace(point,map,true))throw Error();
        }else await sendPrivatePlace(point,target.id);
        if(body.isConnected)closeSheet();
        toast(msg('sent')+' · '+target.name);
        void loadOverview();
      }finally{busy=false;name.disabled=false;list.inert=false;}
    },'ss-action primary send-point');
    submit.disabled=true;
    const search=input('search');search.placeholder=msg('findChat');search.setAttribute('aria-label',msg('findChat'));
    const draw=()=>{
      list.replaceChildren();
      const term=search.value.toLowerCase().trim().replace(/^@/,'');
      for(const d of destinations){
        if(![d.name,d.info].join(' ').toLowerCase().includes(term))continue;
        const row=el('button','thread-open recipient');row.type='button';
        row.setAttribute('aria-pressed',String(selected===d));
        const copy=el('span','thread-copy');copy.append(el('strong','',d.name),el('small','',d.info));
        row.append(face(d.id,d.name,d.group),copy,el('span','',selected===d?'✓':''));
        row.onclick=()=>{
          if(busy)return;
          selected=d;
          for(const b of list.children)b.setAttribute('aria-pressed',String(b===row));
          for(const b of list.children)b.lastElementChild.textContent=b===row?'✓':'';
          hint.textContent=msg(d.group?'pointGroup':'pointPrivate');
          submit.textContent=msg('send')+' · '+d.name+(d.group?'':' ('+d.info+')');
          submit.disabled=false;
        };
        list.append(row);
      }
      if(!list.childElementCount)list.append(el('p','',msg('noChat')));
    };
    search.oninput=()=>{selected=null;submit.disabled=true;submit.textContent=msg('send');hint.textContent=msg('pointOnly');draw();};
    body.append(field(t('camera.placeName'),name),details);
    if(!destinations.length){
      body.append(el('p','',msg('emptyChats')),action(msg('newFriend'),()=>{openFriends();revealFriendForm(true);}),action(msg('newMap'),()=>{openFriends();revealFriendForm(false);}));
      return;
    }
    if(destinations.length>5)body.append(search);
    draw();body.append(list,hint,submit);
  }
  async function sendPrivatePlace(p,to){
    const id=crypto.randomUUID(),photo=p.photo?await prepareSharedPhoto(p.photo):null;
    const path=photo?verifiedId+'/'+id+'.jpg':null;
    const bucket=photo?state.supabase.storage.from('feed-photos'):null;
    if(photo)await checked(bucket.upload(path,photo,{contentType:'image/jpeg',upsert:false}));
    try{
      await checked(state.supabase.from('posts').insert({id,direct_to:to,author_id:verifiedId,place_name:p.name.slice(0,160),place_address:(p.address||'').slice(0,300),caption:(p.note||'').slice(0,1000),latitude:p.lat,longitude:p.lng,photo_path:path}));

    }catch(e){if(path&&e.code)await bucket.remove([path]);throw e;}
  }
  function sendPlaces(places){
    const body=sheet(msg('send')),selected=new Set();
    if(!state.socialFriends.length){body.append(el('p','',msg('emptyFriends')));return;}
    body.append(el('p','',msg('shareWarning')));
    for(const {profile} of state.socialFriends){
      const box=input('checkbox');box.onchange=()=>box.checked?selected.add(profile.id):selected.delete(profile.id);
      body.append(field(profile.display_name+' · @'+profile.username,box));
    }
    const sent=new Set();
    body.append(action(msg('send'),async()=>{
      if(!selected.size){$('#ss-dialog .ss-status').textContent=msg('pick');return;}
      if(!confirm(msg('shareWarning')+' ('+places.length+' × '+selected.size+')'))return;
      for(const to of selected)for(const p of places){
        const key=to+':'+p.id;if(sent.has(key))continue;
        await sendPrivatePlace(p,to);sent.add(key);
      }
      closeSheet();toast(msg('sent'));await loadSocialFeed();
    },'ss-action primary'));
  }
  async function visitPost(id,comment){
    showFriendsFeed();
    if(!state.socialPosts.some(p=>p.id===id))await loadSocialFeed(id);
    const card=$('[data-post="'+CSS.escape(id)+'"]');
    const target=comment&&card?.querySelector('[data-comment="'+CSS.escape(comment)+'"]')||card;
    if(!target){toast(msg('unavailable'),true);return;}
    target.scrollIntoView({block:'center'});
    target.animate([{opacity:.4},{opacity:1}],400);
  }
  async function hideMap(id,hide=true){
    if(hide&&!confirm(msg('hideHint')))return;
    const table=state.supabase.from('hidden_maps');
    await checked(hide?table.insert({map_id:id}):table.delete().eq('map_id',id));
    await loadSharedMaps();renderMapMarkers();closeSheet();toast(msg('saved'));
  }
  function showHidden(){
    const body=sheet(msg('hidden'));
    if(!library.hidden.length)body.append(el('p','',msg('none')));
    library.hidden.forEach(m=>body.append(action(msg('restore')+' · '+m.name,()=>hideMap(m.id,false))));
  }
  const noticeTypes=['request','accepted','like','comment','reply','place','map','message'];
  async function preferences(notices){
    const prefs=await checked(state.supabase.from('social_options').select('requests,activity,share_feed,muted').maybeSingle());
    if(prefs?.muted)library.prefs=prefs;
    const body=sheet(msg(notices?'notifications':'audience'));
    body.append(el('p','',msg(notices?'inApp':'audienceHint')));
    for(const key of notices?noticeTypes:['requests','share_feed','activity']){
      const box=input('checkbox',notices?!library.prefs.muted.includes(key):library.prefs[key]);
      box.value=key;body.append(field(msg(key),box));
    }
    body.append(action(msg('save'),async()=>{
      const boxes=$$('input',body);
      const change=notices?{muted:boxes.filter(b=>!b.checked).map(b=>b.value)}:Object.fromEntries(boxes.map(b=>[b.value,b.checked]));
      const next={...library.prefs,...change,user_id:verifiedId};
      await checked(state.supabase.from('social_options').upsert(next,{onConflict:'user_id'}));
      library.prefs=next;closeSheet();toast(msg('saved'));await loadSocialFeed();
    },'ss-action primary'));
  }
  async function refreshInbox(){
    if(!verifiedId)return;
    const version=++conversations.inboxVersion,user=verifiedId;
    const rows=await checked(state.supabase.from('inbox').select('id,actor,kind,target,detail,seen,created_at,person:profiles!inbox_actor_fkey(display_name)').order('created_at',{ascending:false}).limit(80));
    if(user!==verifiedId||version!==conversations.inboxVersion)return;
    library.notices=rows||[];renderChats();
  }
  async function openInbox(){
    const body=sheet(msg('notifications'));
    body.append(action(msg('preferences'),()=>preferences(true)),action(msg('readAll'),async()=>{
      await checked(state.supabase.from('inbox').update({seen:true}).eq('user_id',verifiedId));await openInbox();
    }),action(msg('clearRead'),async()=>{
      if(!confirm(msg('clearRead')+'?'))return;
      await checked(state.supabase.from('inbox').delete().eq('seen',true).eq('user_id',verifiedId));await openInbox();
    }));
    await refreshInbox();
    if(!library.notices.length)body.append(el('p','',msg('none')));
    for(const n of library.notices){
      body.append(action((n.seen?'':'● ')+(n.person?.display_name||msg('private'))+' · '+msg(n.kind)+' · '+new Date(n.created_at).toLocaleString(state.language),async()=>{
        await checked(state.supabase.from('inbox').update({seen:true}).eq('id',n.id));
        await refreshInbox();
        if(['like','comment','reply','place'].includes(n.kind)){
          const post=await checked(state.supabase.from('posts').select('author_id,direct_to').eq('id',n.target).maybeSingle());
          if(post?.direct_to)return openSocialChat(post.author_id===verifiedId?post.direct_to:post.author_id,n.detail||n.target);
          return visitPost(n.target,n.detail);
        }
        openFriends();
        if(n.kind==='map'){await loadSharedMaps();return openMapChat(n.target,null,n.detail);}
        await loadSocialGraph();
        if(n.kind==='message')return openSocialChat(n.actor);
        friendScreen('people');
        $(n.kind==='request'?'#social-requests':'#social-friends').scrollIntoView({block:'center'});
      },'ss-action ss-notice'));
    }
  }
  let liveChannel,refreshTimer,feedRevision=0;
  function startInbox(){
    if(liveChannel||!verifiedId)return;
    const refresh=()=>{
      clearTimeout(refreshTimer);
      refreshTimer=setTimeout(async()=>{
        if(!verifiedId||document.hidden)return;
        const tasks=[refreshInbox(),loadOverview(),loadSocialGraph()];
        if(state.socialChatFriend)tasks.push(loadSocialMessages());
        if(!$('#social-feed').contains(document.activeElement))tasks.push(loadSocialFeed());
        await Promise.allSettled(tasks);
      },400);
    };
    void refreshInbox().catch(()=>{});void loadOverview();
    void loadCards().then(presencePulse).catch(()=>{});
    liveChannel=state.supabase.channel('activity:'+verifiedId)
      .on('postgres_changes',{event:'*',schema:'public',table:'inbox',filter:'user_id=eq.'+verifiedId},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'friendships'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'post_comments'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'post_likes'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'posts'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'direct_messages'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'shared_map_places'},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'shared_map_ideas'},refresh)
      .subscribe();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
    const user=new URL(location.href).searchParams.get('profile');
    if(user&&/^[a-z0-9_]{3,24}$/.test(user)){
      openFriends();revealFriendForm(true);$('#social-search-username').value=user;$('#social-search-form').requestSubmit();
    }
  }
  function profileLink(){
    if(!state.socialProfile?.username)return;
    const link=new URL(location.pathname,location.origin);link.searchParams.set('profile',state.socialProfile.username);
    const body=sheet(msg('profileLink')),code=qrcode(0,'M');
    code.addData(link.href);code.make();
    const qr=el('img','ss-qr');qr.src=code.createDataURL(6,24);qr.alt=msg('profileLink');
    const url=input('url',link.href);url.readOnly=true;
    body.append(qr,url,el('p','',msg('profileHint')),action(msg('copy'),async()=>{
      await navigator.clipboard.writeText(link.href);toast(msg('copied'));
    }));
    if(navigator.share)body.append(action(msg('send'),()=>navigator.share({url:link.href})));
  }
  async function accountOptions(){
    const body=sheet(msg('security'));
    const user=(await checked(state.supabase.auth.getUser())).user;
    const email=input('email',user.email),password=input('password');password.autocomplete='new-password';
    body.append(field(msg('email'),email),action(msg('emailChange'),async()=>{
      if(!email.value||!email.checkValidity()||email.value===user.email)return email.focus();
      await checked(state.supabase.auth.updateUser({email:email.value.trim()},{emailRedirectTo:authRedirectUrl()}));closeSheet();toast(msg('checkMail'));
    }),field(msg('password'),password),action(msg('changePassword'),async()=>{
      if(password.value.length<8){password.minLength=8;password.required=true;password.reportValidity();return;}
      await checked(state.supabase.auth.updateUser({password:password.value}));password.value='';closeSheet();toast(msg('saved'));
    }));
    const google=user.identities?.find(i=>i.provider==='google');
    if(google&&user.identities.length>1)body.append(action(msg('unlink'),async()=>{
      if(confirm(msg('unlink')+'?')){await checked(state.supabase.auth.unlinkIdentity(google));closeSheet();toast(msg('saved'));}
    }));
    else if(!google&&await authProviderEnabled('google'))body.append(action(msg('linkGoogle'),async()=>{
      await checked(state.supabase.auth.linkIdentity({provider:'google',options:{redirectTo:authRedirectUrl()}}));
    }));
    else body.append(el('p','',msg(google?'onlyGoogle':'noGoogle')));
  }
  async function storageOptions(){
    const body=sheet(msg('storage'));
    const stats=await navigator.storage?.estimate?.();
    body.append(el('p','',msg('localHint')),el('p','',stats?.usage!=null?msg('usage')+' '+(stats.usage/1048576).toFixed(1)+' MB':msg('unknown')));
    body.append(action(msg('export'),async()=>{
      if(!confirm(msg('plain')))return;
      const encode=async({photo,...rest})=>({...rest,photo:photo?await localImage(photo):null});
      const data={version:1,profile:state.profile,places:await Promise.all(state.places.map(encode)),collections:await Promise.all(library.collections.map(encode)),outings:state.outings};
      const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='SpotSave-'+localDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }));
  }
  function insertTools(selector,id,where='before'){
    const n=el('div','ss-tools');n.id=id;$(selector)[where](n);return n;
  }
  function inboxButton(){
    const b=action(msg('notifications'),openInbox);
    const badge=el('span','ss-badge');badge.hidden=true;b.append(badge);return b;
  }
  const fixedText=[];
  function registerFixedText(){
    const keys=new Map();
    for(const [key,pair] of Object.entries(window.SpotSaveLabels)){
      if(key.startsWith('text'))for(const value of pair)keys.set(value,key);
    }
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode,text=node.data.trim(),key=keys.get(text);
      if(!key||node.parentElement.closest('script,style,[data-i18n]'))continue;
      if(node.parentElement.tagName==='OPTION'&&!node.parentElement.hasAttribute('value'))node.parentElement.value=node.parentElement.textContent;
      fixedText.push({node,key});
    }
  }
  function bindExpansion(){
    registerFixedText();
    const home=el('section','ss-home');home.id='atlas';
    home.innerHTML='<div id="home-sections"></div>';
    $('.live-location-strip').after(home);
    const dialog=el('dialog');dialog.id='ss-dialog';document.body.append(dialog);
    dialog.onclose=()=>revokeImages(dialog);
    insertTools('#saved-grid','library-tools');
    insertTools('#saved-grid','selected-tools');
    insertTools('#saved-grid','library-more','after');
    insertTools('#discover-status','ss-filters');
    insertTools('#privacy-settings h3','audience-tools','after');
    insertTools('#page-account .profile-account-card','security-tools','after');
    insertTools('#page-profile .settings-top','account-tools','after');
    insertTools('#shared-map-list','hidden-tools');
    const pulse=()=>void presencePulse().catch(()=>{});
    window.setInterval(pulse,60000);
    document.addEventListener('visibilitychange',pulse);
    insertTools('#social-feed','feed-more','after');
    $$('.nav-item[data-page="friends"]').forEach(nav=>{const b=el('span','ss-badge');b.hidden=true;nav.append(b);});
    $('#open-account').addEventListener('click',renderExpansion);
    $('#saved-search').addEventListener('input',()=>{library.limit=24;},true);
    $('#category-filter').addEventListener('change',()=>{library.limit=24;},true);
    renderExpansion();
  }
  function renderExpansion(){
    if(!$('#home-sections'))return;
    $('#ss-avatar').onclick=()=>pageTo('account');
    $('#account-tools').replaceChildren(inboxButton(),action(msg('storage'),storageOptions),action(msg('preferences'),()=>preferences(true)));
    $('#security-tools').replaceChildren(action(msg('chatPreferences'),chatPreferences),action(msg('profileLink'),profileLink),action(msg('security'),accountOptions),action(state.socialFriends.length+' '+msg('friends'),openFriends),action(msg('shared'),()=>showFriendsFeed()));
    $('#audience-tools').replaceChildren(action(msg('audience'),()=>preferences(false)));
    $('#hidden-tools').replaceChildren(...(library.hidden.length?[action(msg('hidden'),showHidden)]:[]));
    renderChats();
    const hours=options(['any','known','now'].map(key=>[key,msg(key)]),()=>renderDiscover());
    hours.id='ss-hours';hours.value=$('#ss-hours')?.value||'any';
    const range=options([['',msg('anyDistance')],...['1','2','5','10','25','50'].map(n=>[n,n+' km'])],()=>renderDiscover());
    range.id='ss-range';range.value=$('#ss-range')?.value||'';
    const interests=input('checkbox',$('#ss-interests')?.checked);interests.id='ss-interests';interests.onchange=()=>renderDiscover();
    $('#ss-filters').replaceChildren(field(msg('hours'),hours),field(msg('distance'),range),field(msg('interests'),interests));
    renderLibraryTools();renderHome();
    showBadges();
  }

  init();
})();

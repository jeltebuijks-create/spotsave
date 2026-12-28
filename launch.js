    (() => {
      const splash=document.getElementById('launch');
      const replayIntro=true;
      try{if(!replayIntro&&localStorage.getItem('spotsave-launch-v1'))return;}catch{}
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!reduced)splash.querySelectorAll('[data-photo]').forEach(img=>img.src='intro/'+img.dataset.photo+'.jpg');
      splash.hidden=false;
      document.body.classList.add('launching');
      setTimeout(()=>{
        try{localStorage.setItem('spotsave-launch-v1','1');}catch{}
        document.body.classList.remove('launching');
        splash.remove();
      },reduced?650:4800);
    })();

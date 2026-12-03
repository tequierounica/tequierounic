document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('img[src^="images/"]').forEach(img=>{img.src=img.getAttribute('src').replace(/^images\//,'');});
  document.querySelectorAll('[data-gallery]').forEach(card=>{card.dataset.gallery=card.dataset.gallery.split('|').map(src=>src.replace(/^images\//,'')).join('|');});
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  const toggle=document.querySelector('.nav-toggle'); const nav=document.querySelector('.site-nav');
  if(toggle&&nav){toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);});nav.addEventListener('click',e=>{if(e.target.matches('a')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});}
  const filter=document.querySelector('#product-filter'); const cards=[...document.querySelectorAll('.product-card')]; const count=document.querySelector('#product-count'); const empty=document.querySelector('#empty-state');
  if(filter){const update=()=>{const value=filter.value;let visible=0;cards.forEach(card=>{const show=value==='all'||card.dataset.category===value;card.hidden=!show;if(show)visible++;});if(count)count.textContent=visible;if(empty)empty.hidden=visible!==0;};filter.addEventListener('change',update);update();}
  const galleryImages=[...document.querySelectorAll('.product-gallery img')];
  if(galleryImages.length){
    const modal=document.createElement('div');
    modal.className='gallery-modal';
    modal.hidden=true;
    modal.innerHTML='<div class="gallery-modal-backdrop" data-gallery-close></div><div class="gallery-dialog" role="dialog" aria-modal="true" aria-labelledby="gallery-title"><button class="gallery-close" type="button" data-gallery-close aria-label="Cerrar galería">×</button><p class="eyebrow">Galería del producto</p><h2 id="gallery-title"></h2><div class="gallery-stage"><button class="gallery-nav gallery-prev" type="button" aria-label="Foto anterior">‹</button><img class="gallery-main" alt=""><button class="gallery-nav gallery-next" type="button" aria-label="Foto siguiente">›</button></div><div class="gallery-thumbs" role="list"></div></div>';
    document.body.append(modal);
    const main=modal.querySelector('.gallery-main'); const title=modal.querySelector('#gallery-title'); const thumbs=modal.querySelector('.gallery-thumbs'); const prev=modal.querySelector('.gallery-prev'); const next=modal.querySelector('.gallery-next'); let items=[]; let current=0; let lastFocus=null;
    const render=()=>{const item=items[current];main.src=item.src;main.alt=item.alt;thumbs.innerHTML=items.map((image,index)=>`<button class="gallery-thumb${index===current?' is-active':''}" type="button" aria-label="Ver foto ${index+1}" aria-current="${index===current?'true':'false'}"><img src="${image.src}" alt=""></button>`).join('');thumbs.querySelectorAll('button').forEach((button,index)=>button.addEventListener('click',()=>{current=index;render()}));prev.hidden=items.length<2;next.hidden=items.length<2;};
    const open=(image)=>{lastFocus=image;const card=image.closest('.product-card');title.textContent=card?.querySelector('h2')?.textContent||'Producto';const gallery=card?.dataset.gallery?.split('|').filter(Boolean)||[];const sources=[image.src,...gallery].filter((src,index,list)=>list.indexOf(src)===index);items=sources.map(src=>({src,alt:`${title.textContent}, vista de producto`}));current=0;render();modal.hidden=false;document.body.classList.add('modal-open');modal.querySelector('.gallery-close').focus();};
    const close=()=>{modal.hidden=true;document.body.classList.remove('modal-open');lastFocus?.focus();};
    galleryImages.forEach(image=>{image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label',`Ampliar fotos de ${image.closest('.product-card')?.querySelector('h2')?.textContent||'este producto'}`);image.addEventListener('click',()=>open(image));image.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open(image);}});});
    modal.addEventListener('click',event=>{if(event.target.matches('[data-gallery-close]'))close();});
    prev.addEventListener('click',()=>{current=(current-1+items.length)%items.length;render();});next.addEventListener('click',()=>{current=(current+1)%items.length;render();});
    document.addEventListener('keydown',event=>{if(modal.hidden)return;if(event.key==='Escape')close();if(event.key==='ArrowLeft'){current=(current-1+items.length)%items.length;render();}if(event.key==='ArrowRight'){current=(current+1)%items.length;render();}});
  }
  const form=document.querySelector('#contact-form');
  if(form){const params=new URLSearchParams(window.location.search);const product=params.get('producto');const message=form.querySelector('#message');if(product&&message)message.value=`Hola, quisiera consultar por: ${product}.\n\n`;
    form.addEventListener('submit',e=>{e.preventDefault();const status=document.querySelector('#form-status');if(!form.checkValidity()){form.reportValidity();return;}const data=new FormData(form);const subject=`Consulta desde Te Quiero${product?` · ${product}`:''}`;const body=`Nombre: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;window.location.href=`mailto:tequierounic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;if(status)status.textContent='Abrimos tu aplicación de correo para que revises el mensaje antes de enviarlo.';});}

  const telegramUrl='https://t.me/TeQuieroUnicBot';
  const webContactUrl='https://tequierounic-telegram.tequierounic.workers.dev/contact';
  const faqItems=[
    {question:'¿Qué productos hacen?',answer:'Creamos productos textiles hechos a mano, como neceseres, almohadones materos, bolsos, delantales y otros accesorios para disfrutar y regalar.'},
    {question:'¿Puedo pedir un diseño personalizado?',answer:'Sí. Contanos qué tenés en mente, qué colores preferís y para cuándo lo necesitás. Te respondemos con las opciones disponibles.'},
    {question:'¿Cómo consulto por un producto?',answer:'Podés escribirnos desde la sección Contacto o tocar el botón de Telegram. Te ayudamos a elegir el producto y confirmamos disponibilidad.'},
    {question:'¿Hacen envíos?',answer:'Coordinamos la entrega o el envío según la zona. Escribinos con tu localidad para indicarte la alternativa disponible.'},
    {question:'¿Dónde están?',answer:'Te Quiero está en Villa Adelina, San Isidro, Buenos Aires. La atención se coordina previamente por mensaje.'}
  ];
  const initSupportWidgets=()=>{
    if(document.querySelector('.support-widgets'))return;
    const widgets=document.createElement('div');
    widgets.className='support-widgets';
    widgets.innerHTML=`
      <section class="web-contact" aria-label="Enviar consulta por Telegram" hidden>
        <div class="faq-chat-header">
          <div><p class="faq-chat-kicker">Te Quiero Unic</p><h2>Escribinos por Telegram</h2></div>
          <button class="faq-chat-close web-contact-close" type="button" aria-label="Cerrar formulario">×</button>
        </div>
        <p class="faq-chat-intro">Escribí tu consulta y la recibiremos directamente en nuestro Telegram.</p>
        <form class="web-contact-form">
          <label for="web-contact-name">Nombre <span aria-hidden="true">*</span></label>
          <input id="web-contact-name" name="name" type="text" maxlength="100" autocomplete="name" required placeholder="Tu nombre">
          <label for="web-contact-phone">Teléfono o WhatsApp <span aria-hidden="true">*</span></label>
          <input id="web-contact-phone" name="phone" type="tel" maxlength="40" autocomplete="tel" required placeholder="Tu número de contacto">
          <label for="web-contact-message">Consulta <span aria-hidden="true">*</span></label>
          <textarea id="web-contact-message" name="message" rows="4" maxlength="2000" required placeholder="Escribí tu consulta..."></textarea>
          <label class="web-contact-consent"><input name="consent" type="checkbox" required><span>Acepto que Te Quiero guarde estos datos para responder mi consulta.</span></label>
          <button class="button button-primary" type="submit">Enviar consulta <span aria-hidden="true">↗</span></button>
          <p class="form-status web-contact-status" role="status" aria-live="polite"></p>
        </form>
      </section>
      <section class="faq-chat" aria-label="Asistente de preguntas frecuentes" hidden>
        <div class="faq-chat-header">
          <div><p class="faq-chat-kicker">Te Quiero responde</p><h2>¿En qué podemos ayudarte?</h2></div>
          <button class="faq-chat-close" type="button" aria-label="Cerrar asistente">×</button>
        </div>
        <p class="faq-chat-intro">Elegí una pregunta y te damos una respuesta rápida.</p>
        <div class="faq-list" role="list"></div>
        <div class="faq-answer" aria-live="polite" hidden></div>
        <a class="faq-contact-link" href="contacto.html">¿Necesitás algo más? Contactanos →</a>
      </section>
      <a class="telegram-float" href="${telegramUrl}" target="_blank" rel="noopener" aria-label="Consultar por Telegram">
        <span class="telegram-mark" aria-hidden="true">➤</span><span class="telegram-label">Consultar por Telegram</span>
      </a>
      <button class="faq-chat-toggle" type="button" aria-expanded="false" aria-controls="faq-chat" aria-label="Abrir preguntas frecuentes">
        <span class="faq-chat-icon" aria-hidden="true">?</span><span class="faq-chat-toggle-label">Ayuda</span>
      </button>`;
    const chat=widgets.querySelector('.faq-chat');
    const webContact=widgets.querySelector('.web-contact');
    chat.id='faq-chat';
    const toggle=widgets.querySelector('.faq-chat-toggle');
    const close=widgets.querySelector('.faq-chat-close');
    const list=widgets.querySelector('.faq-list');
    const answer=widgets.querySelector('.faq-answer');
    const contactLink=widgets.querySelector('.faq-contact-link');
    const telegramButton=widgets.querySelector('.telegram-float');
    const webContactForm=widgets.querySelector('.web-contact-form');
    const webContactStatus=widgets.querySelector('.web-contact-status');
    const webContactClose=widgets.querySelector('.web-contact-close');
    const setOpen=open=>{chat.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)list.querySelector('button')?.focus();else toggle.focus();};
    const setWebContactOpen=open=>{webContact.hidden=!open;if(open)webContactForm.querySelector('textarea')?.focus();else telegramButton.focus();};
    const showQuestion=item=>{list.hidden=true;answer.hidden=false;answer.innerHTML=`<p class="faq-answer-question">${item.question}</p><p>${item.answer}</p><button class="faq-back" type="button">← Ver todas las preguntas</button>`;answer.querySelector('.faq-back').addEventListener('click',()=>{answer.hidden=true;list.hidden=false;list.querySelector('button')?.focus();});};
    faqItems.forEach(item=>{const button=document.createElement('button');button.type='button';button.className='faq-question';button.textContent=item.question;button.addEventListener('click',()=>showQuestion(item));list.append(button);});
    toggle.addEventListener('click',()=>setOpen(chat.hidden));close.addEventListener('click',()=>setOpen(false));
    telegramButton.addEventListener('click',event=>{event.preventDefault();setWebContactOpen(true);});
    webContactClose.addEventListener('click',()=>setWebContactOpen(false));
    webContactForm.addEventListener('submit',async event=>{
      event.preventDefault();
      if(!webContactForm.checkValidity()){webContactForm.reportValidity();return;}
      const data=new FormData(webContactForm);
      webContactStatus.textContent='Enviando tu consulta...';
      try{
        const response=await fetch(webContactUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:data.get('name'),phone:data.get('phone'),message:data.get('message'),channel:'telegram',consent:data.get('consent')==='on'})});
        if(!response.ok)throw new Error('No se pudo enviar');
        webContactForm.reset();
        webContactStatus.textContent='¡Listo! Recibimos tu consulta y te responderemos a la brevedad.';
      }catch(error){webContactStatus.textContent='No pudimos enviar la consulta. Probá nuevamente en un momento.';}
    });
    contactLink.addEventListener('click',()=>setOpen(false));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!chat.hidden)setOpen(false);});
    document.body.append(widgets);
  };
  initSupportWidgets();
});

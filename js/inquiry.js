(() => {
  const limits = {fullname:120,email:254,phone:40,country:100,budget:120,project_timeline:200,company:180,partnership_interest:250,company_website:500,message:4000}
  const attempts = new WeakMap()
  document.addEventListener('submit',async event=>{
    const form=event.target
    if(!form.matches('form.contact-page-form'))return
    event.preventDefault()
    event.stopImmediatePropagation()
    const partnership=form.id==='contact-form-developers'
    if(!partnership&&form.id!=='contact-form')return
    if(!form.reportValidity()||!form.elements.consent?.checked||form.elements._honey?.value)return
    const button=form.querySelector('button[type="submit"]')
    if(!button||button.disabled)return
    const label=button.querySelector('span')||button
    const old=label.textContent
    let status=form.querySelector('.form-send-status')
    if(!status){status=document.createElement('p');status.className='form-send-status';status.setAttribute('role','status');button.parentNode.append(status)}
    if(Date.now()-(attempts.get(form)||0)<15000){
      status.textContent='Please wait a moment before submitting again.'
      return
    }
    const fields={_subject:partnership?'Partnership inquiry — Panorama Studio':'Project inquiry — Panorama Studio',_template:'table',consent:'yes',_honey:''}
    const keys=['fullname','email','phone','country','message',...(partnership?['company','partnership_interest','company_website']:['budget','project_timeline'])]
    for(const key of keys){
      const field=form.elements.namedItem(key)
      if(!field||field.disabled)continue
      const value=(field.tagName==='SELECT'?field.selectedOptions[0]?.textContent:field.value)?.trim()||''
      if(key==='phone'&&(!/^\+?[\d ().-]+$/.test(value)||value.replace(/\D/g,'').length<6)){
        status.textContent='Please enter a complete phone number.'
        field.focus()
        return
      }
      if(field.required&&!field.value.trim()||value.length>limits[key]||key!=='message'&&/[\r\n]/.test(value)){
        field.focus()
        status.textContent='Please check this field before sending.'
        return
      }
      if(value)fields[key]=value
    }
    if(!fields.fullname||!fields.email||!fields.phone||!fields.country)return
    attempts.set(form,Date.now())
    button.disabled=true;label.textContent='Sending…';status.textContent=''
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),15000)
    try{
      const response=await fetch('https://formsubmit.co/ajax/alexmerinophoto@gmail.com',{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'strict-origin',signal:controller.signal,
        headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(fields)
      })
      const result=await response.json()
      if(!response.ok||result.success!==true&&result.success!=='true')throw Error()
      status.textContent='Request submitted. We will be in touch soon.'
      form.reset()
    }catch{status.textContent='Delivery could not be confirmed. Please try again or email alexmerinophoto@gmail.com.'}
    finally{clearTimeout(timeout);button.disabled=false;label.textContent=old}
  },true)
})()

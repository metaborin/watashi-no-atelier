// Existing learning/room regression tests always play as the first user.
module.exports=function openFirstSlot(page){
  for(const op of ['goto','reload']){
    const navigate=page[op].bind(page);
    page[op]=async(...args)=>{
      const result=await navigate(...args), first=page.locator('[data-do="openSave"][data-id="0"]');
      if(await first.count())await first.click();
      return result;
    };
  }
  return page;
};

(function(){
  'use strict';
  var form=document.querySelector('.lead-form');
  if(!form)return;
  var params=new URLSearchParams(location.search);
  var campaign=[];var clicks=[];
  params.forEach(function(value,key){if(/^utm_(source|medium|campaign|term|content)$/i.test(key))campaign.push([key,value].join('='));if(/^(gclid|gbraid|wbraid|msclkid|fbclid)$/i.test(key))clicks.push([key,value].join('='));});
  form.elements.campaign_params.value=campaign.join('&');
  form.elements.click_ids.value=clicks.join('&');
  form.elements.origin_page.value=location.href;
})();

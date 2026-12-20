export function arrows(dataKey, index, count, unit) {
  const arrow=(previous)=>{
    const target=index+(previous?-1:1);
    const word=previous?'Previous':'Next';
    return '<button type="button" class="step-arrow" data-'+dataKey+'="'+target+'" data-direction="'+(previous?'previous':'next')+'" aria-label="'+word+' '+unit+'" title="'+word+' '+unit+'"'+(target<0||target>=count?' disabled':'')+'><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="'+(previous?'m15 6-6 6 6 6':'m9 6 6 6-6 6')+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  };
  return '<div class="rr-step-controls">'+arrow(true)+'<span class="rr-step-index" aria-live="polite">'+(index+1)+' / '+count+'</span>'+arrow(false)+'</div>';
}

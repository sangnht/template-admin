// Chart.js retains its animated geometry, scales, tooltips and hit testing.
const mode = () => document.documentElement.dataset.template;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const palettes = {
  depth: ['#7764ec','#20babe','#ffa454','#ee739e','#5189cb','#88bd58'],
  motion: ['#ac78f4','#ff9869','#4bcaa8','#ffcf48','#659ae4','#f581be']
};
const ink = '#392448';
function polygon(ctx,color,points){
  ctx.fillStyle=color;
  ctx.beginPath();
  points.forEach(([x,y])=>ctx.lineTo(x,y));
  ctx.closePath();
  ctx.fill();
}
function paintBars({ctx,chartArea},bars,theme){
  ctx.save();
  bars.forEach(({x,y,width,base,active},i)=>{
    const height=base-y;
    if(height<.5)return;
    const w=width*.88, left=x-w/2, right=x+w/2;
    if(theme==='depth'){
      const d=Math.min(w*.31,8,chartArea.right-right);
      const gradient=ctx.createLinearGradient(left,0,right,0);
      gradient.addColorStop(0,active?'#9bf6ef':'#b8adff');
      gradient.addColorStop(.18,active?'#47e4d9':'#9481ff');
      gradient.addColorStop(1,active?'#14b5be':'#6955ee');
      ctx.fillStyle=gradient;
      ctx.fillRect(left,y,w,height);
      polygon(ctx,active?'#128696':'#483eba',[[right,y],[right+d,y-d*.68],[right+d,base-d*.68],[right,base]]);
      polygon(ctx,active?'#b6fffb':'#d2caff',[[left,y],[left+d,y-d*.68],[right+d,y-d*.68],[right,y]]);
      ctx.fillStyle='#ffffff80';
      ctx.fillRect(left,y,w,1);
    }else{
      ctx.lineWidth=active?3:1.7;
      ctx.strokeStyle=ink;
      ctx.fillStyle=active?'#ffea67':palettes[theme][i%4];
      ctx.beginPath();
      ctx.roundRect(left,y,w,height,[w*.48,w*.48,3,3]);
      ctx.fill();
      ctx.stroke();
      if(height>20 && w>=12){
        ctx.fillStyle=ink;
        for(const dx of [-1,1]){
          ctx.beginPath();
          ctx.ellipse(x+dx*w*.16,y+w*.48,1.15,active ? .8 : 2,0,0,Math.PI*2);
          ctx.fill();
        }
        if(w>17){
          ctx.beginPath();
          ctx.arc(x,y+w*.54,2.6,.2,Math.PI-.2);
          ctx.stroke();
        }
      }
    }
  });
  ctx.restore();
}
function styleChart(chart){
  const theme=mode(), colors=palettes[theme], type=chart.config.type;
  const options=chart.config.options;
  chart.originalTheme ??= {
    series:chart.data.datasets.map(d=>({...d})),
    animation:options.animation,layout:options.layout,
    tooltip:options.plugins.tooltip.backgroundColor
  };
  const original=chart.originalTheme;
  const compact=matchMedia('(pointer:coarse), (max-width:760px)').matches;
  if(compact)options.devicePixelRatio=Math.min(1.5,devicePixelRatio);
  options.animation=reduced.matches?false:original.animation;
  const dark=document.body.classList.contains('dark');
  const text=dark?'#d8dfed':'#485466';
  for(const axis of Object.values(options.scales||{})){
    if(!axis.ticks)continue;
    axis.ticks.color=text;
    axis.ticks.font={family:'DM Sans, sans-serif',size:12,weight:500};
    if(axis.grid)axis.grid.color=dark?'#ffffff21':'#18254715';
  }
  if(options.plugins.legend?.labels)options.plugins.legend.labels.color=text;
  options.plugins.tooltip.bodyFont={size:13};
  options.layout=original.layout;
  options.plugins.tooltip.backgroundColor=original.tooltip;
  chart.data.datasets=chart.data.datasets.map(({data},i)=>({...original.series[i],data}));
  if(type==='doughnut'){
    const legend=chart.canvas.closest('.panel')?.querySelectorAll('.source-legend i');
    legend?.forEach((el,i)=>el.style.background=(colors||original.series[0].backgroundColor)[i]);
  }
  if(!colors){if(compact&&!reduced.matches)options.animation={duration:360};return}
  const depth=theme==='depth';
  options.animation=reduced.matches?false:{duration:compact?420:depth?960:1150,easing:depth?'easeOutQuart':'easeOutBounce',
    delay:c=>!compact&&c.type==='data' && c.mode==='default'?c.dataIndex*38:0};
  options.layout={padding:{top:10,bottom:12,left:5,right:10}};
  options.plugins.tooltip.backgroundColor=depth?'#302966':ink;
  chart.data.datasets.forEach((d,i)=>{
    if(type==='doughnut')Object.assign(d,{backgroundColor:colors,borderWidth:depth?1:2,borderColor:depth?'#ffffff80':ink,hoverOffset:8,spacing:depth?2:4,borderRadius:depth?2:6});
    if(type==='line')Object.assign(d,{borderColor:colors[i],backgroundColor:colors[i]+'22',borderWidth:depth?4:3,
      pointRadius:depth?5:6,pointHoverRadius:9,pointBackgroundColor:depth?'#fff':colors[i+2],
      pointBorderColor:depth?colors[i]:ink,pointBorderWidth:2,pointStyle:!depth&&i?'rectRot':'circle'});
  });
}
export function initializeChartThemes(){
  if(!window.Chart)return;
  Chart.register({
    id:'sproutVisuals',
    beforeInit:styleChart,
    beforeDatasetDraw(chart,{meta}){
      const theme=mode();
      if(!palettes[theme])return;
      if(meta.type==='bar'){
        paintBars(chart,meta.data,theme);
        return false;
      }
      const {ctx}=chart;
      ctx.save();
      if(meta.type==='doughnut'){
        for(let j=theme==='depth'?10:4;j>0;j--){
          ctx.save();
          ctx.translate(0,j);
          for(const arc of meta.data){
            const options=arc.options;
            arc.options={...options,backgroundColor:theme==='depth'?Chart.helpers.color(options.backgroundColor).darken(.32).hexString():ink,borderWidth:0};
            arc.draw(ctx);
            arc.options=options;
          }
          ctx.restore();
        }
      }else if(meta.type==='line'){
        ctx.shadowColor=theme==='depth'?'#43389288':'#49285360';
        ctx.shadowBlur=theme==='depth'?5:0;
        ctx.shadowOffsetY=theme==='depth'?6:3;
        meta.dataset.draw(ctx,chart.chartArea);
      }
      ctx.restore();
    }
  });
  const refresh=()=>{
    for(const chart of Object.values(Chart.instances)){
      chart.stop();
      styleChart(chart);
      chart.update('none');
      if(!reduced.matches && palettes[mode()]){chart.reset();chart.update()}
    }
  };
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-template']});
  let dark=document.body.classList.contains('dark');
  new MutationObserver(()=>{
    const next=document.body.classList.contains('dark');
    if(next!==dark){dark=next;refresh()}
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',refresh);
}

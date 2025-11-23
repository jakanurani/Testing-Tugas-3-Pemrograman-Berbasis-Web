// js/components/status-badge.js
Vue.component('status-badge',{
  props:['qty','safety'],
  computed:{
    status(){
      if(this.qty === 0) return {text:'Kosong', color:'--danger'};
      if(this.qty < this.safety) return {text:'Menipis', color:'--warn'};
      return {text:'Aman', color:'--success'};
    },
    styleDot(){ return {backgroundColor: getComputedStyle(document.documentElement).getPropertyValue(this.status.color) } }
  },
  template:`
    <div class="status-dot">
      <span class="dot" :style="styleDot"></span>
      <span class="small">{{status.text}}</span>
    </div>
  `
});

// js/components/app-modal.js
Vue.component('app-modal',{
  props:['show','title'],
  methods:{
    close(){ this.$emit('update:show', false) },
    ok(){ this.$emit('ok') }
  },
  template:`
    <div v-if="show" class="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:40">
      <div style="background:var(--card);padding:16px;border-radius:12px;width:420px;max-width:90%">
        <h3 style="margin:0 0 8px">{{title||'Konfirmasi'}}</h3>
        <div class="small" style="margin-bottom:12px"><slot></slot></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn ghost" @click="close">Batal</button>
          <button class="btn" @click="ok">Ya, Lanjutkan</button>
        </div>
      </div>
    </div>
  `
});

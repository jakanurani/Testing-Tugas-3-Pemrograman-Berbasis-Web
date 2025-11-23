// js/app.js
new Vue({
  el:'#app',
  data:{
    loading:true,
    data: { upbjjList:[], kategoriList:[], pengirimanList:[], paket:[], stok:[], tracking:[] },
    tab: 'stok'
  },
  created(){
    ApiService.fetchAll().then(json=>{
      // Map JSON names to our variables
      this.data.upbjjList = json.upbjjList || [];
      this.data.kategoriList = json.kategoriList || [];
      this.data.pengirimanList = json.pengirimanList || [];
      this.data.paket = json.paket || [];
      this.data.stok = json.stok || [];
      this.data.tracking = json.tracking || [];
      this.loading = false;
    }).catch(err=>{
      console.error(err);
      alert('Gagal memuat data sumber. Pastikan path file JSON benar.');
      this.loading = false;
    });
  },
  methods:{
    onUpdateStok(newList){
      // update in-memory and optionally persist to localStorage
      this.data.stok = newList;
      try { localStorage.setItem('sitta_stok', JSON.stringify(this.data.stok)); } catch(e){}
    },
    onCreateStok(){ /* optional hook */ },
    onDeleteStok(){ /* optional hook */ }
  }
});

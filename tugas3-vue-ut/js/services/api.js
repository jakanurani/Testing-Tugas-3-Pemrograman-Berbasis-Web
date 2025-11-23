// js/services/api.js
const ApiService = {
  dataUrl: '/mnt/data/dataBahanAjar.json', // <-- sesuaikan path. Anda meng-upload file ini pada: /mnt/data/dataBahanAjar.json
  fetchAll(){
    return fetch(this.dataUrl).then(r=>{
      if(!r.ok) throw new Error('Gagal memuat data');
      return r.json();
    })
  }
}

window.ApiService = ApiService;

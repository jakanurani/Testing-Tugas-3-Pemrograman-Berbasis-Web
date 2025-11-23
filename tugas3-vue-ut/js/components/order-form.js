// js/components/order-form.js
Vue.component('order-form',{
  props:['paketList','upbjjList','pengirimanList'],
  data(){
    return {
      form:{nim:'', nama:'', paket:'', ekspedisi:'', tanggalKirim:'', total:0},
      paketDetail:null
    }
  },
  watch:{
    'form.paket'(v){
      this.paketDetail = this.paketList.find(p=>p.kode===v) || null;
      this.form.total = this.paketDetail ? this.paketDetail.harga : 0;
    }
  },
  methods:{
    today(){
      const d = new Date();
      return `${d.getDate()} ${this.monthName(d)} ${d.getFullYear()}`;
    },
    monthName(d){ return ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][d.getMonth()]; },
    submitOrder(){
      // simple validation
      if(!this.form.nim || !this.form.nama || !this.form.paket){ alert('Lengkapi NIM, Nama, dan Paket'); return; }
      alert('Order tersimpan (mock). Total: ' + this.formatCurrency(this.form.total));
      this.form = {nim:'', nama:'', paket:'', ekspedisi:'', tanggalKirim:'', total:0};
      this.paketDetail = null;
    },
    formatCurrency(n){ return 'Rp ' + Number(n).toLocaleString('id-ID') }
  },
  template:`
    <div class="card">
      <h3>Form Pemesanan Paket</h3>
      <div class="small">Gunakan enter untuk submit saat fokus pada tombol simpan</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
        <input class="input" v-model="form.nim" placeholder="NIM" />
        <input class="input" v-model="form.nama" placeholder="Nama Lengkap" />
        <select class="input" v-model="form.paket">
          <option value="">Pilih Paket</option>
          <option v-for="p in paketList" :key="p.kode" :value="p.kode">{{p.kode}} - {{p.nama}}</option>
        </select>
        <select class="input" v-model="form.ekspedisi">
          <option value="">Pilih Ekspedisi</option>
          <option v-for="e in pengirimanList" :key="e.kode" :value="e.kode">{{e.nama}}</option>
        </select>
        <input class="input" type="date" v-model="form.tanggalKirim" />
        <div style="display:flex;align-items:center" class="small">Total: <strong style="margin-left:8px">{{formatCurrency(form.total)}}</strong></div>
      </div>

      <div v-if="paketDetail" class="card" style="margin-top:12px">
        <h4 style="margin:0">{{paketDetail.nama}} — Isi paket</h4>
        <ul class="small" style="margin-top:8px">
          <li v-for="k in paketDetail.isi" :key="k">{{k}}</li>
        </ul>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
        <button class="btn ghost" @click="form={nim:'',nama:'',paket:'',ekspedisi:'',tanggalKirim:'',total:0}">Reset</button>
        <button class="btn" @click="submitOrder">Simpan Pesanan</button>
      </div>
    </div>
  `
});

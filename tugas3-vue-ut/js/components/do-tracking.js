// js/components/do-tracking.js
Vue.component('do-tracking',{
  props:['tracking','paketList','upbjjList'],
  data(){
    return {
      query:'', results: [],
      newDO:{nim:'', nama:'', ekspedisi:'REG', paket:'', tanggalKirim:'', perjalanan:[]},
      localTracking: JSON.parse(JSON.stringify(this.tracking || []))
    }
  },
  created(){
    this.localTracking = JSON.parse(JSON.stringify(this.tracking || []));
    window.addEventListener('keydown', this.onKey);
  },
  beforeDestroy(){
    window.removeEventListener('keydown', this.onKey);
  },
  methods:{
    onKey(e){
      if(e.key === 'Escape'){ this.clearSearch() }
      if(e.key === 'Enter'){ /* handled by specific input via @keyup.enter or button */ }
    },
    search(){
      const q = this.query.trim().toLowerCase();
      if(!q){ this.results = []; return; }
      this.results = this.localTracking.filter(obj=>{
        const key = Object.keys(obj)[0];
        const val = obj[key];
        return key.toLowerCase().includes(q) || (val.nim && val.nim.toLowerCase().includes(q));
      });
    },
    clearSearch(){ this.query=''; this.results=[]; },
    genNumber(){
      // Generate DO year + sequence. Find highest existing sequence for current year
      const year = new Date().getFullYear();
      let maxSeq = 0;
      this.localTracking.forEach(obj=>{
        const key = Object.keys(obj)[0];
        const m = key.match(/DO(\d{4})-(\d+)/);
        if(m && Number(m[1])===year){ maxSeq = Math.max(maxSeq, Number(m[2])); }
      });
      const seq = (maxSeq + 1).toString().padStart(4,'0');
      return `DO${year}-${seq}`;
    },
    addDO(){
      if(!this.newDO.nim || !this.newDO.nama || !this.newDO.paket){ alert('Lengkapi NIM, Nama, Paket'); return; }
      const kode = this.genNumber();
      const paketObj = this.paketList.find(p=>p.kode===this.newDO.paket);
      const total = paketObj ? paketObj.harga : 0;
      const entry = {};
      entry[kode] = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: 'Dibuat',
        ekspedisi: this.newDO.ekspedisi,
        tanggalKirim: this.newDO.tanggalKirim || new Date().toISOString().slice(0,10),
        paket: this.newDO.paket,
        total: total,
        perjalanan: []
      };
      this.localTracking.unshift(entry);
      alert(`DO dibuat: ${kode}`);
      // reset
      this.newDO = {nim:'', nama:'', ekspedisi:'REG', paket:'', tanggalKirim:'', perjalanan:[]};
    },
    addProgress(doObj, keterangan){
      if(!keterangan) return;
      const key = Object.keys(doObj)[0];
      const ent = doObj[key];
      const now = new Date();
      ent.perjalanan.push({waktu: now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')+' '+ now.toTimeString().split(' ')[0], keterangan});
      ent.status = 'Dalam Perjalanan';
      // trigger reactivity
      this.localTracking = JSON.parse(JSON.stringify(this.localTracking));
    },
    formatCurrency(n){ return 'Rp ' + Number(n).toLocaleString('id-ID') },
    formatDateIsoToIndo(d){
      if(!d) return '-';
      const dt = new Date(d);
      return `${dt.getDate()} ${['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'][dt.getMonth()]} ${dt.getFullYear()}`;
    }
  },
  template:`
    <div>
      <div class="card">
        <h3>Tracking Delivery Order</h3>
        <div class="controls" style="margin-top:8px">
          <input class="input" v-model="query" placeholder="Cari No DO atau NIM" @keyup.enter="search" />
          <button class="btn ghost" @click="search">Cari</button>
          <button class="btn ghost" @click="clearSearch">Reset (Esc)</button>
        </div>

        <div style="margin-top:12px">
          <div v-if="results.length === 0 && query" class="small card">Tidak ada hasil.</div>
          <div v-for="obj in (results.length?results:localTracking)" :key="Object.keys(obj)[0]" class="card" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <strong>{{Object.keys(obj)[0]}}</strong>
                <div class="small">{{Object.values(obj)[0].nama}} • NIM: {{Object.values(obj)[0].nim}}</div>
                <div class="small">Ekspedisi: {{Object.values(obj)[0].ekspedisi}} • Tgl kirim: {{formatDateIsoToIndo(Object.values(obj)[0].tanggalKirim)}}</div>
              </div>
              <div style="text-align:right">
                <div class="small">Total</div>
                <div><strong>{{formatCurrency(Object.values(obj)[0].total)}}</strong></div>
              </div>
            </div>
            <div style="margin-top:8px">
              <h5 style="margin:0 0 6px">Perjalanan</h5>
              <ul class="small">
                <li v-for="p in Object.values(obj)[0].perjalanan" :key="p.waktu">{{p.waktu}} — {{p.keterangan || p.keterangan}}</li>
              </ul>
              <div style="display:flex;gap:8px;margin-top:8px">
                <input placeholder="Tambah keterangan perjalanan" class="input" v-model="Object.values(obj)[0].__newProg" @keyup.enter="addProgress(obj, Object.values(obj)[0].__newProg); Object.values(obj)[0].__newProg=''" />
                <button class="btn" @click="addProgress(obj, Object.values(obj)[0].__newProg); Object.values(obj)[0].__newProg=''">Tambah</button>
              </div>
            </div>
          </div>
        </div>

        <div class="card" style="margin-top:12px">
          <h4>Tambah DO Baru</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
            <input v-model="newDO.nim" class="input" placeholder="NIM">
            <input v-model="newDO.nama" class="input" placeholder="Nama">
            <select v-model="newDO.paket" class="input">
              <option value="">Pilih paket</option>
              <option v-for="p in paketList" :key="p.kode" :value="p.kode">{{p.kode}} - {{p.nama}}</option>
            </select>
            <select v-model="newDO.ekspedisi" class="input">
              <option v-for="e of [{kode:'REG',nama:'Reguler'},{kode:'EXP',nama:'Ekspres'}]" :key="e.kode" :value="e.kode">{{e.nama}}</option>
            </select>
            <input type="date" v-model="newDO.tanggalKirim" class="input">
            <div class="small">Total: <strong>{{formatCurrency( paketList.find(p=>p.kode===newDO.paket) ? paketList.find(p=>p.kode===newDO.paket).harga : 0)}}</strong></div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
            <button class="btn ghost" @click="newDO={nim:'',nama:'',ekspedisi:'REG',paket:'',tanggalKirim:'',perjalanan:[]}">Reset</button>
            <button class="btn" @click="addDO">Buat DO</button>
          </div>
        </div>
      </div>
    </div>
  `
});

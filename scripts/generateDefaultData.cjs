const fs = require('fs')
const path = require('path')

const brands = [
  'Samsung','iPhone','Tecno','Realme','Redmi','Oppo','Vivo','Infinix','OnePlus','Google Pixel','Nokia','Motorola'
]

const partTypes = ['Screen','Battery','Charging Port','Camera','Speaker','Microphone']
const difficulties = ['Easy','Medium','Hard']
const toolsPool = [
  'Phillips PH0','Phillips PH00','Pentalobe P2','Y000 Screwdriver','T5 Screwdriver',
  'Heat Gun','Spudger','Suction Cup','Plastic Pry Tool','Tweezers','Hot Air Station'
]

function pick(arr) { return arr[Math.floor(Math.random()*arr.length)] }

const entries = []
brands.forEach((brand) => {
  for (let i=1;i<=10;i++){
    const model = `${brand} Model ${i}`
    const partType = pick(partTypes)
    const priceUSD = Math.round((Math.random()*80)+20)
    const pricePKR = priceUSD * 280
    const difficulty = pick(difficulties)
    const tools = Array.from(new Set(Array.from({length: 3}, ()=>pick(toolsPool))))
    const notes = [`Power off device before starting.`,`Use ESD precautions.`,`Work slowly around connectors.`].join(' ')
    const warnings = `Wear eye protection. Disconnect battery when necessary.`
    const compatible = [model, `${brand} Model ${Math.max(1, i-1)}`]
    entries.push({
      id: `${brand.replace(/\s+/g,'')}-${i}-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      name: `${brand} ${model} ${partType}`,
      brand,
      models: [model],
      partType,
      price: pricePKR,
      priceUSD,
      currency: 'PKR',
      difficulty,
      tools,
      notes,
      warnings,
      compatibleWith: compatible,
      createdAt: Date.now(),
    })
  }
})

const out = path.join(__dirname,'..','public','defaultData.json')
fs.mkdirSync(path.dirname(out),{recursive:true})
fs.writeFileSync(out, JSON.stringify(entries, null, 2))
console.log('Wrote', entries.length, 'entries to', out)

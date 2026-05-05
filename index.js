import express from "express"
import axios from "axios"
import bodyParser from "body-parser"


const port = 3000
const app = express()
app.set('view-engine','ejs')
app.use(express.static("public"))
app.use(bodyParser.urlencoded({extended:true}));

app.get("/", (req,res) => {
   try{
     res.render("index.ejs")
   }
   catch(error){
    console.log("Failed to load page")
   }
})

app.get("/exchange-page", async(req,res) => {
  const response = await axios.get("https://api.frankfurter.dev/v1/latest")
  const result = response.data
  res.render("exchange-page.ejs", {
    date:result.date,
    base:result.base,
    rates:result.rates
  })
})

app.get("/rates", async (req,res) => {
  try{
  const response = await axios.get("https://api.frankfurter.dev/v1/latest")
  const result = response.data
  res.render("rates.ejs" , {
    date:result.date,
    base:result.base,
    rates:result.rates
  })
  }
  catch(error){
    console.log("Data could not be fetched")
  }
})

app.post("/convert", async (req, res) => {
  try {
    // Access form values
    const amount = parseFloat(req.body.amount)
    const fromCurrency = req.body.fromCurrency
    const toCurrency = req.body.toCurrency

    // Fetch conversion from API
    const response = await axios.get(
      `https://api.frankfurter.dev/v1/latest?base=${fromCurrency}&symbols=${toCurrency}`
    )
    const result = response.data

    // Do the conversion
    const rate = result.rates[toCurrency]
    const convertedAmount = amount * rate

    // Send result to EJS
    res.render("result.ejs", {
      amount: amount,
      fromCurrency: fromCurrency,
      toCurrency: toCurrency,
      convertedAmount: convertedAmount.toFixed(2),
      rate: rate
    })
  } catch(error) {
    console.log("Conversion failed:", error)
  }
})

app.get("/history", async(req,res) => {
  try{

    const response = await axios.get("https://api.frankfurter.dev/v1/latest")
    const result = response.data

    res.render("history.ejs",{
    date:result.date,
    base:result.base,
    rates:result.rates
    })
  }
  catch(error){
    console.log("Past data could not be fetched.")
  }
})
app.post("/history-rates" ,async(req,res) => {
  try{
    const history_date = req.body.date
    const history_base = req.body.base

  const response = await axios.get(`https://api.frankfurter.dev/v1/${history_date}?base=${history_base}`)
  const result = response.data
  res.render("result-history.ejs" , {
    date:history_date,
    base:history_base,
    rates:result.rates
  })

  }
  catch(error){
    console.log("Data could not be fetched.")
  }
})





app.listen(port , () =>{
    console.log(`Server listening at ${port}`)
})
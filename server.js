const express = require('express');
const app = express();

app.use(express.json());

// --- 1. Config ---

let taxConfig = {
    personalAllowance: 60000, 
    donationMax: 200000,      // 
    kReceiptMax: 50000        
};


// --- 2. API คำนวณภาษี ---
app.post('/tax/calculations', (req, res) => {
    try {
        const { totalIncome, wht = 0, allowances = [] } = req.body;

        if (typeof totalIncome !== 'number' || totalIncome < 0) return res.status(400).json({ error: "Invalid totalIncome" });
        if (typeof wht !== 'number' || wht < 0) return res.status(400).json({ error: "Invalid WHT" });

        // Step 1: คำนวณเงินได้สุทธิ
        const personalAllowance = taxConfig.personalAllowance;
        
        let donationAmount = 0;
        let kReceiptAmount = 0;

        for (const item of allowances) {
            if (item.allowanceType === 'donation') donationAmount += Math.max(0, item.amount);
            else if (item.allowanceType === 'k-receipt') kReceiptAmount += Math.max(0, item.amount);
        }

        const finalDonation = Math.min(donationAmount, taxConfig.donationMax); 
        const finalKReceipt = Math.min(kReceiptAmount, taxConfig.kReceiptMax);
        const totalDeductions = personalAllowance + finalDonation + finalKReceipt;

        let netIncome = totalIncome - totalDeductions;
        if (netIncome < 0) netIncome = 0;

        // Step 2: คำนวณภาษี
        let totalTax = 0;
        let taxLevel = [];
        const brackets = [
            { min: 0, max: 150000, rate: 0.0, name: "0-150,000" },
            { min: 150000, max: 500000, rate: 0.10, name: "150,001-500,000" },
            { min: 500000, max: 1000000, rate: 0.15, name: "500,001-1,000,000" },
            { min: 1000000, max: 2000000, rate: 0.20, name: "1,000,001-2,000,000" },
            { min: 2000000, max: Infinity, rate: 0.35, name: "2,000,001 ขึ้นไป" }
        ];

        for (let bracket of brackets) {
            let taxInThisBracket = 0;
            if (netIncome > bracket.min) {
                const ceiling = bracket.max;
                const floor = bracket.min;
                let amount = (netIncome > ceiling) ? (ceiling - floor) : (netIncome - floor);
                if (amount > 0) taxInThisBracket = amount * bracket.rate;
            }
            totalTax += taxInThisBracket;
            taxLevel.push({ level: bracket.name, tax: parseFloat(taxInThisBracket.toFixed(2)) });
        }

        // Step 3: Result
        let taxPayable = Math.max(0, totalTax - wht);

        res.json({
            tax: parseFloat(taxPayable.toFixed(2))
            
        });

    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" });
    }
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
## Tax Calculator API

REST API สำหรับคำนวณภาษีเงินได้บุคคลธรรมดา ตามเกณฑ์แบบขั้นบันได

## เทคโนโลยีที่ใช้

Node.js (Runtime Environment)

Express.js (Web Framework)

## ข้อกำหนดเบื้องต้น (Prerequisites)

Node.js (เวอร์ชัน 14 ขึ้นไปแนะนำ)

npm (Node Package Manager)

## วิธีการติดตั้ง

Clone repository หรือดาวน์โหลดซอร์สโค้ด

## ติดตั้ง dependencies ด้วยคำสั่ง:

npm install


## วิธีการรันโปรแกรม

รันคำสั่ง:

node server.js


API จะรันที่ http://localhost:3000

API Endpoints

POST /tax/calculations

## ใช้สำหรับคำนวณภาษีเงินได้สุทธิ

Request Header:

Content-Type: application/json

Request Body Parameters:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| totalIncome | Number | Yes | รายได้รวมทั้งปี |
| wht | Number | No | ภาษีหัก ณ ที่จ่าย (Default: 0) |
| allowances | Array | No | รายการลดหย่อนภาษีเพิ่มเติม (Default: []) |

## ตัวอย่าง Request Body:

{
  "totalIncome": 750000,
  "wht": 0,
  "allowances": [
    {
      "allowanceType": "donation",
      "amount": 20000
    }
  ]
}


## ตัวอย่าง Response:

{
  "tax": 61500
}


## ตัวอย่างการใช้งาน (Usage Examples)

1. คำนวณภาษีพื้นฐาน (ไม่มีหัก ณ ที่จ่าย)

curl -X POST http://localhost:3000/tax/calculations \
  -H "Content-Type: application/json" \
  -d '{
    "totalIncome": 750000,
    "wht": 0,
    "allowances": []
  }'


2. คำนวณภาษีแบบมี WHT

curl -X POST http://localhost:3000/tax/calculations \
  -H "Content-Type: application/json" \
  -d '{
    "totalIncome": 600000,
    "wht": 15000,
    "allowances": []
  }'


3. คำนวณแบบมีเงินบริจาค (Donation)

curl -X POST http://localhost:3000/tax/calculations \
  -H "Content-Type: application/json" \
  -d '{
    "totalIncome": 500000,
    "wht": 0,
    "allowances": [
      { "allowanceType": "donation", "amount": 100000 }
    ]
  }'

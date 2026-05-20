import "dotenv/config";

const apikey = process.env.CELCOM_API_KEY;
const partnerID = process.env.CELCOM_PARTNER_ID;
const message = "Test message from ChurchVault";
const shortcode = process.env.CELCOM_SHORTCODE;
const mobile = process.env.CELCOM_TEST_MOBILE || "254712345678";

if (!apikey || !partnerID || !shortcode) {
  throw new Error("Set CELCOM_API_KEY, CELCOM_PARTNER_ID, and CELCOM_SHORTCODE in .env first.");
}

const params = new URLSearchParams({
  apikey,
  partnerID,
  message,
  shortcode,
  mobile,
});
const url = `https://isms.celcomafrica.com/api/services/sendsms/?${params.toString()}`;

console.log("Sending Celcom GET request for test mobile:", mobile);

fetch(url)
.then(res => {
  console.log("HTTP status:", res.status);
  return res.text();
})
.then(text => {
  console.log("Raw response text:", text);
})
.catch(err => console.error("Error sending SMS:", err));

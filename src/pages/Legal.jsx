import { SITE } from '../config'

const DOCS = {
  terms: { title: 'Terms & Conditions', body: [
    ['Using this website', 'By browsing or buying from OnDrive you agree to these terms. You must be 18 or older, or have a parent or guardian place the order for you.'],
    ['Products and grades', 'Our bats are natural wood and hand finished, so grain, colour and weight vary slightly from the photos. Grades (for example Kashmiri Willow Master Grade, English Willow Grade A to D) describe the wood quality as assessed by us.'],
    ['Prices and orders', 'Prices are in Indian Rupees. We confirm prices and stock on our servers when you place an order. An order is confirmed only after we verify your payment.'],
    ['Payment', 'Payment is made by scanning the UPI QR code shown after you place an order and entering your 12-digit transaction ID. Orders not paid within 30 minutes expire automatically and the items are released back to stock.'],
    ['Accounts', 'Keep your login details private. You are responsible for activity under your account. We may suspend accounts that misuse the site.'],
    ['Bulk orders', 'Bulk quotes are valid for the period stated in the quote. Wholesale terms are agreed with you directly.'],
    ['Changes', 'We may update these terms from time to time. The latest version is always on this page.'],
    ['Contact', `Questions? Write to ${SITE.email}.`],
  ]},
  privacy: { title: 'Privacy Policy', body: [
    ['What we collect', 'Your name, email, phone number, shipping address, order details, and the payment transaction ID and screenshot you submit. Bulk inquiries include your business details.'],
    ['How we use it', 'To create your account, process and deliver orders, verify payments, answer inquiries and prevent fraud. We do not sell your data.'],
    ['Passwords', 'Passwords are never stored in readable form. They are hashed by our authentication provider (Supabase).'],
    ['Where it is stored', 'Data is stored with Supabase. Payment screenshots are kept in a private storage area visible only to you and our admin team.'],
    ['Your choices', `You can ask us to correct or delete your data by emailing ${SITE.email}. Some order records may be kept where required by law.`],
    ['Cookies', 'We use only what is needed to keep you signed in and remember your cart.'],
  ]},
  'shipping-returns': { title: 'Shipping & Returns', body: [
    ['Dispatch', 'Orders are prepared after payment is verified. You can follow every stage (confirmed, shipped, delivered) on the My Orders page.'],
    ['Delivery time', 'Delivery times depend on your location and are shared when your order ships.'],
    ['Damaged or wrong item', 'If your bat arrives damaged or is not what you ordered, contact us within 48 hours of delivery with photos and we will repair, replace or refund it.'],
    ['Manufacturing defects', 'Genuine manufacturing defects are replaced. Normal wear, knocking-in damage, cracks from misuse, or water damage are not covered.'],
    ['Returns', 'Unused bats in original condition can be returned within 7 days of delivery. Customised or bulk orders are not returnable.'],
    ['Refunds', 'Approved refunds are sent back by UPI to the account you paid from.'],
    ['Contact', `Email ${SITE.email} or call ${SITE.phone}.`],
  ]},
}

export default function Legal({ doc }) {
  const d = DOCS[doc]
  return (
    <div className="container section legal">
      <h1>{d.title}</h1>
      <p className="muted">Last updated: December 2026</p>
      {d.body.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}
    </div>
  )
}

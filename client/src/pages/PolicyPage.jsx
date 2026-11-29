import { Link } from 'react-router-dom';

const POLICY_CONTENT = {
  shipping: {
    eyebrow: 'Client Care',
    title: 'Shipping & Returns',
    sections: [
      {
        heading: 'Dispatch & Delivery Timelines',
        body: 'All orders are inspected and dispatched from our Mumbai studio within 24–48 business hours. Metro deliveries typically arrive within 2–4 business days; pan-India deliveries take 4–6 business days.',
      },
      {
        heading: 'Shipping Charges',
        body: 'Orders with a subtotal of ₹1,999 or above qualify for complimentary express shipping. Orders below ₹1,999 carry a flat ₹149 shipping fee.',
      },
      {
        heading: '14-Day Returns & Size Exchanges',
        body: 'Unworn garments with original hangtags attached may be returned or exchanged within 14 days of delivery. Contact our demo studio concierge at concierge@atelier09.demo with your AT09 order number.',
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal · Demo Store Notice',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Data Handling in This Demo',
        body: 'ATELIER 09 is a full-stack e-commerce demonstration application. Account credentials are hashed with bcrypt, session tokens are signed via JWT, and newsletter/order records are stored securely in the local MongoDB database.',
      },
      {
        heading: 'Payment Security',
        body: 'Online payments operate exclusively through Razorpay Test Mode using cryptographic server-side HMAC SHA-256 signature verification. Secret keys never leave the backend server.',
      },
    ],
  },
  terms: {
    eyebrow: 'Legal · Demo Store Notice',
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Demo Showcase Usage',
        body: 'Products, pricing in Indian Rupees (INR), SKU records, and Mumbai studio contact details presented on this website are realistic demo data prepared to showcase full-stack retail capabilities.',
      },
      {
        heading: 'Pricing & Stock Validation',
        body: 'All order totals, shipping rules, and promotional discounts (WELCOME10, FIRST15) are computed authoritatively on the backend server prior to order confirmation.',
      },
    ],
  },
};

const PolicyPage = ({ type = 'shipping' }) => {
  const doc = POLICY_CONTENT[type] || POLICY_CONTENT.shipping;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-2">{doc.eyebrow}</p>
      <h1 className="font-serif text-4xl text-charcoal border-b border-hairline pb-5 mb-8">
        {doc.title}
      </h1>

      <div className="space-y-8">
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-serif text-2xl text-charcoal mb-2">{sec.heading}</h2>
            <p className="text-sm text-muted leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-12 pt-6 border-t border-hairline">
        <Link
          to="/shop"
          className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
        >
          Back to Shop
        </Link>
      </div>
    </div>
  );
};

export default PolicyPage;

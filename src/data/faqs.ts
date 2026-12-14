// Single source of truth for FAQ content. FAQ.tsx renders this list on the
// page; src/lib/schema.ts turns the same list into the JSON-LD `FAQPage`
// node. Edit the questions/answers here — do NOT edit them separately in
// FAQ.tsx or in index.html, that's what caused the two to drift apart.
//
// NOTE: customers supply water and power (see Terms §5) — keep every answer
// here consistent with that.
//
// Prices, durations, zones and fees are built from src/data/services.ts and
// src/data/business.ts, so changing a price there updates these answers too
// (and the FAQPage JSON-LD and /llms.txt, which read this list).
import { ALL_SERVICES } from "@/data/services";
import { GREEN_ZONE_SUBURBS, RED_ZONE_EXAMPLES, RED_ZONE_OUTCALL_FEE, listText } from "@/data/business";

export type Faq = {
  q: string;
  a: string;
};

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const priceList = listText(ALL_SERVICES.filter((s) => s.price != null).map((s) => `${s.title} from $${s.price}`));
const durationList = listText(ALL_SERVICES.map((s) => `${s.title} ${lowerFirst(s.duration)}`));

export const FAQS: Faq[] = [
  {
    q: "What areas do you service?",
    a: "We’re based in Ryde and service Ryde and surrounding Sydney suburbs. Travel fees may apply for locations outside our standard service area. Please ensure power and water are accessible at your dedicated location.",
  },
  // Added 2026-12-11: the questions customers ask most (and ask AI assistants), answered from the fact sheet.
  {
    q: "Do you come to my home or workplace?",
    a: "Yes. We're a fully mobile service: the detailer comes to your home, apartment car park or workplace, so your car never has to move. There's no workshop to visit. All we need is access to the car, mains water, a power outlet and a safe place to work.",
  },
  {
    q: "How much does a car detail cost?",
    a: `Our starting prices are ${priceList}. Ceramic coating is quoted per car, because the price depends on the paint and the protection option you choose. The final price depends on the vehicle's size and condition, and any extra charge is agreed with you before work starts. A $${RED_ZONE_OUTCALL_FEE} outcall fee applies in the Red Zone.`,
  },
  {
    q: "Is there a travel or outcall fee?",
    a: `There's no outcall fee in our Green Zone: ${listText(GREEN_ZONE_SUBURBS)}. In the Red Zone, for example ${listText(RED_ZONE_EXAMPLES)}, a $${RED_ZONE_OUTCALL_FEE} outcall fee applies. We don't take bookings outside the Red Zone. The service area map shows which zone your suburb is in.`,
  },
  {
    q: "How long does a detail take?",
    a: `It depends on the service: ${durationList}. Heavily soiled cars and added extras can take longer, and we'll tell you if we expect that when we confirm your booking.`,
  },
  {
    q: "How do I book a detail?",
    a: "Simply fill out our booking form or contact our mobile number with your vehicle make/model, suburb, the service you’re interested in and a few photos of the car. We’ll confirm availability, provide a quote and organise a suitable time to come to you.",
  },
  {
    q: "Do I need to supply water and power?",
    a: "Yes. Please make sure we can reach a standard mains water supply and a 240V power outlet close to the car. If that isn't possible at your location, contact us before booking. If water, power or access isn't available on the day and nothing was arranged beforehand, we may be unable to do the job and a $100 call-out fee can apply (see our Terms, section 5).",
  },
  {
    q: "How do I pay?",
    a: "Payment is due when the job is finished, by cash or bank transfer. We can't accept credit or debit cards at the moment.",
  },
  {
    q: "Do I need to be home while you work?",
    a: "No. As long as we have access to the vehicle and a suitable place to work, with power and water accessible, you can leave us to take care of the rest. We'll let you know when your vehicle is ready and be on our way!",
  },
  {
    q: "Can I send photos before getting a quote?",
    a: "Yes, and we actually recommend it. Photos of the interior and exterior help us understand the vehicle's condition and provide a more accurate quote before your appointment. This is also a common approach among professional mobile detailers.",
  },
  {
    q: "Can you remove pet hair?",
    a: "Yes. Pet Hair Removal is available as an extra, quoted to suit the vehicle. Let us know about pets when you book (photos help), because heavy pet hair takes extra time. Any extra charge is agreed with you before we start.",
  },
  {
    q: "What happens if it rains on the day?",
    a: "If weather conditions prevent us from safely completing the service, we'll contact you to reschedule. An undercover area such as a garage or carport can often allow the service to go ahead.",
  },
  {
    q: "What happens if you find something that needs extra work?",
    a: "We'll always discuss additional work with you before doing it. There are no surprise charges — if something requires extra time or a specialised treatment, we'll explain the options and price first.",
  },
  {
    q: "Will my car look brand new after a detail?",
    a: "A professional detail can make a significant difference to your vehicle's appearance, but results depend on its age, condition and existing damage. We aim to restore the vehicle as much as safely possible rather than promising unrealistic results.",
  },
  {
    q: "What should I do after my detail?",
    a: "We'll provide any relevant aftercare advice based on the services performed. Following the recommended washing and maintenance methods will help keep your vehicle looking its best and extend the results of your detail.",
  },
  {
    q: "How do I keep my car looking this good?",
    a: "The best way to maintain your vehicle after a detail is with regular professional maintenance. Our maintenance plans make it easy to keep your car clean, protected and looking its best year-round, while reducing the need for expensive deep details later on. Ask us about our maintenance options when booking your detail.",
  },
  {
    q: "Will paint correction remove every scratch?",
    a: "No, paint correction does not remove all scratches. It depends on how deep the scratch is:\n\nLight swirl marks and wash scratches: usually removable.\nLight clear-coat scratches: often removed or significantly reduced.\nDeeper scratches that catch your fingernail: usually cannot be fully removed by polishing.\nScratches through the clear coat into the colour or primer: cannot be safely polished out.\nDeep damage exposing bare metal: needs touch-up or paint repair, not paint correction.",
  },
];

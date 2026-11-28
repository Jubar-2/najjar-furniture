import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import dbConnect from "@/db/dbConnect";
import Service from "@/models/service.model";
import { ServiceContentSchema } from "@/schemas/service.schema";
import { getCanonicalUrl } from "@/lib/siteUrl";

type Detail = { title: string; description: string; iconName: string };
type FAQ = { question: string; answer: string };
type Profile = {
  slug: string;
  title: string;
  shortDescription: string;
  paragraph: string;
  image: string;
  imageAlt: string;
  gallery: string[];
  heroHeading: string;
  heroIntro: string;
  overviewHeading: string;
  sectionOne: { heading: string; body: string; bullets: string[] };
  sectionTwo: { heading: string; body: string; bullets: string[] };
  customHeading: string;
  customBody: string;
  benefits: [Detail, Detail, Detail];
  features: [Detail, Detail, Detail];
  faqs: [FAQ, FAQ, FAQ, FAQ];
  displayOrder: number;
  featured: boolean;
  legacy?: { title: string; shortDescription: string; image: string };
};

const imageInfo = (src: string, alt: string, caption = "") => ({ src, alt, caption, publicId: "" });
const detail = (title: string, description: string, iconName: string): Detail => ({ title, description, iconName });
const faq = (question: string, answer: string): FAQ => ({ question, answer: "<p>" + answer + "</p>" });

const profiles: Profile[] = [
  {
    slug: "custom-furniture", title: "Custom Furniture",
    legacy: { title: "Custom Furniture", shortDescription: "Make a piece that feels at home in your space. We shape the design, finish, and details around the way you live.", image: "/images/services/port3.png" },
    shortDescription: "Made-to-order wooden furniture shaped around your room, routines, preferred finish, and the details that make a piece feel like yours.",
    paragraph: "Najjar Furniture creates made-to-order wooden pieces for homes that call for a considered fit. Start with a reference, a room, or an idea, then discuss proportions, practical details, and finish with our team. Each project is reviewed individually so the design and making approach suit its intended use. We confirm the scope and quote with you before work begins.",
    image: "/images/services/port3.png", imageAlt: "Handcrafted wooden dining table and chairs in a bright dining room",
    gallery: ["/images/services/port2.png", "/images/services/wood-furniture.png"],
    heroHeading: "Furniture Made Around Your Home", heroIntro: "Bring us a room, a reference, or a rough idea. We will help shape a wooden furniture piece around the way you use your space.",
    overviewHeading: "A considered process, from idea to finished piece",
    sectionOne: { heading: "Start with the room and the way you use it", body: "Share approximate measurements, reference images, and the role the furniture should play. We can then discuss proportions, useful details, and a direction that feels at home in your interior.", bullets: ["Room-led dimensions and proportions", "Practical details discussed before production", "A clear scope for your quote"] },
    sectionTwo: { heading: "Made with careful woodworking", body: "Once the design and finish are agreed, the piece moves into making. Attention to joinery, surface preparation, and finishing gives wooden furniture its character.", bullets: ["Wood and finish choices discussed for the project", "Careful assembly and surface preparation", "Final review before delivery"] },
    customHeading: "How a custom project moves forward", customBody: "We begin by discussing your idea and requirements, review measurements and references, and prepare a scope for your quote. After you confirm the design details, our team plans the making and delivery steps with you.",
    benefits: [detail("A better fit", "Plan dimensions around the available floor area and how people move through the room.", "ruler"), detail("Your preferred details", "Discuss the form, storage, comfort, and finish that matter for the piece.", "palette"), detail("One connected conversation", "Keep design and making discussions together from the first brief.", "heart")],
    features: [detail("Furniture type", "Tables, seating, beds, and other wooden furniture suited to the project.", "layers"), detail("Dimensions", "Approximate measurements and clearances for the intended setting.", "ruler"), detail("Finish", "Available wood tones and surface finishes can be discussed with the team.", "sparkles")],
    faqs: [faq("What should I share for a custom furniture quote?", "Share the furniture type, approximate measurements, a reference if available, your preferred finish, and where the piece will be used."), faq("Can I request a particular size?", "Yes. Discuss your room dimensions and intended use with the team. Final measurements should be confirmed before production."), faq("Can I choose the finish?", "Available wood tones and finishes can be discussed for your piece. The agreed selection will be included in the project scope."), faq("How long does a custom piece take?", "Timing depends on the design, materials, and current workload. We will discuss an estimated schedule with your quote.")],
    displayOrder: 0, featured: true,
  },
  {
    slug: "made-to-measure", title: "Made to Measure",
    legacy: { title: "Made to Measure", shortDescription: "From a compact corner to a full room, we build to your dimensions for a considered fit and a clean finish.", image: "/images/services/port2.png" },
    shortDescription: "Wooden furniture planned around your measurements, available space, and storage needs, with dimensions agreed before production.",
    paragraph: "Rooms rarely follow standard dimensions. Made-to-measure furniture lets you plan a considered fit for a particular wall, corner, or room layout. We discuss measurements, intended use, and preferred finish, then confirm the project scope before production. The result is furniture planned for its setting rather than selected from a standard size alone.",
    image: "/images/services/wood-furniture.png", imageAlt: "Wooden chair, storage cabinet, and bookcase designed for different spaces",
    gallery: ["/images/services/port0.png", "/images/services/bad01.png"],
    heroHeading: "A More Considered Fit", heroIntro: "Use your room measurements to guide the proportions and practical details of wooden furniture made for its intended place.",
    overviewHeading: "Furniture planned around the available space",
    sectionOne: { heading: "Measure before choosing the form", body: "Note the available width, depth, and height, along with doors, windows, sockets, and walkways. These details help guide a suitable furniture form and practical clearances.", bullets: ["Measure the intended location", "Include nearby openings and fixed features", "Consider access for delivery and placement"] },
    sectionTwo: { heading: "Confirm details before making", body: "After the dimensions and practical details are reviewed, confirm the project scope, finish, and specifications. This keeps expectations clear before production starts.", bullets: ["Review proposed dimensions", "Agree intended use and storage", "Confirm finish and quote"] },
    customHeading: "A useful measurement checklist", customBody: "Measure the available space in more than one place if floors or walls are uneven. Record fixed features and the route the furniture must take to reach the room. Photos with measurements can help explain the setting.",
    benefits: [detail("Space-aware proportions", "Discuss dimensions that work with the room and its walkways.", "ruler"), detail("Purposeful storage", "Plan shelves, drawers, or open areas around what you need to keep.", "layers"), detail("Clear specifications", "Agree important measurements and finish before making begins.", "shield")],
    features: [detail("Overall dimensions", "Set width, depth, and height for the intended location.", "ruler"), detail("Storage layout", "Discuss shelves, drawers, doors, or open display areas where suitable.", "layers"), detail("Placement access", "Consider stairways, doors, lifts, and the delivery route.", "truck")],
    faqs: [faq("Do I need exact measurements to ask for a quote?", "Approximate measurements are enough for an initial discussion. Final dimensions and site details should be agreed before work is confirmed."), faq("Can made-to-measure furniture include storage?", "Storage details such as shelves, drawers, or enclosed areas can be discussed where they suit the furniture and intended use."), faq("What if my walls or floor are uneven?", "Mention uneven walls, floors, and fixed features. They can affect fit and should be considered before dimensions are finalized."), faq("Can I send room photos?", "Yes. Photos alongside approximate measurements can help explain the layout and intended furniture location.")],
    displayOrder: 1, featured: true,
  },
  {
    slug: "furniture-design", title: "Furniture Design",
    legacy: { title: "Furniture Design", shortDescription: "Work with our team to refine proportions, materials, and finishes before your piece moves into production.", image: "/images/services/port0.png" },
    shortDescription: "Shape a furniture idea into a practical design by discussing the room, proportions, use, materials, and finishing details before making begins.",
    paragraph: "Good furniture design balances appearance with the everyday demands of a room. Our design conversations help turn your references and requirements into a practical direction for a made-to-order piece. We review its intended use, approximate dimensions, overall form, and finish options before the work is confirmed, giving you a chance to consider important details.",
    image: "/images/services/port0.png", imageAlt: "Wooden living room furniture arranged against a warm paneled wall",
    gallery: ["/images/services/port3.png", "/images/services/port2.png"],
    heroHeading: "Thoughtful Furniture Design", heroIntro: "Refine the proportions, function, and finish of a furniture idea before it moves into production.",
    overviewHeading: "Make the decisions before the making",
    sectionOne: { heading: "Build a clear design brief", body: "Bring room measurements, reference images, and notes about how the furniture will be used. These inputs help guide its shape, scale, comfort, and practical details.", bullets: ["Clarify the furniture's purpose", "Review references and proportions", "Consider how it relates to the room"] },
    sectionTwo: { heading: "Review materials and finishing", body: "Discuss available wood and surface finishes in the context of the design and expected use. Include agreed details in the project scope before work begins.", bullets: ["Compare suitable finish directions", "Review practical construction details", "Confirm design scope before production"] },
    customHeading: "A collaborative design approach", customBody: "We use your requirements as the starting point, not a fixed template. The team can help identify practical trade-offs and confirm what is included in the design and making scope before the quote is accepted.",
    benefits: [detail("Shared understanding", "Turn references and requirements into a brief the team can discuss.", "heart"), detail("Thoughtful proportions", "Consider the furniture in relation to its room and intended use.", "ruler"), detail("Fewer open decisions", "Review key options before confirming the making scope.", "shield")],
    features: [detail("Form and scale", "Discuss silhouette, proportions, and room clearances.", "palette"), detail("Everyday function", "Consider comfort, access, storage, and cleaning needs.", "sparkles"), detail("Finish direction", "Review available wood tones and surface finishes.", "layers")],
    faqs: [faq("Do I need a finished design before contacting you?", "No. An idea, reference image, or description of the room and its needs is a useful starting point."), faq("Can you work from an inspiration photo?", "Yes. A reference can communicate a preferred style or detail. The final design should also suit your measurements and intended use."), faq("Can I request a specific finish?", "Available finishes can be reviewed with the team. Confirm the selection and any limitations before production."), faq("When does design move into production?", "Production should begin after the project details, quote, and agreed design scope have been confirmed.")],
    displayOrder: 2, featured: true,
  },
  {
    slug: "upholstery", title: "Upholstery",
    legacy: { title: "Upholstery", shortDescription: "Choose comfortable fabrics and thoughtful finishing details for sofas, chairs, beds, and more.", image: "/images/services/port1.png" },
    shortDescription: "Plan upholstery for sofas and seating by discussing the furniture, its condition, comfort, fabric preferences, and suitable finishing details.",
    paragraph: "Upholstery changes how a piece feels and how it sits within a room. We can discuss upholstery requirements for sofas, chairs, and other suitable furniture shown in the project. We review the piece's condition, your comfort and appearance preferences, and available fabric choices. The exact scope depends on the furniture and should be confirmed after discussion.",
    image: "/images/services/port1.png", imageAlt: "Light upholstered sofa with a warm wooden frame",
    gallery: ["/images/services/port2.png", "/images/services/port0.png"],
    heroHeading: "Upholstery for Sofas and Seating", heroIntro: "Discuss fabric, comfort, and finishing details for suitable upholstered furniture with our team.",
    overviewHeading: "Upholstery suited to the furniture",
    sectionOne: { heading: "Review the piece and its condition", body: "Share clear photos or arrange a discussion about the furniture. We can review its existing frame, upholstery, areas that need attention, and whether it is suitable for the requested work.", bullets: ["Identify furniture type and current condition", "Discuss comfort and support expectations", "Confirm the work included in the quote"] },
    sectionTwo: { heading: "Choose a fabric and finish direction", body: "Talk through the look, feel, and intended use when considering fabric options. Availability and suitability vary, so confirm the final selection with the team.", bullets: ["Consider color and texture in the room", "Think about daily use and care", "Confirm material availability before work begins"] },
    customHeading: "Choose upholstery for everyday use", customBody: "Consider who uses the furniture, how often it is used, and the cleaning routine you can maintain. Those details help guide a practical conversation about available fabrics and care expectations.",
    benefits: [detail("A personal look", "Explore fabric textures and colors that suit your room.", "palette"), detail("Comfort in focus", "Discuss cushion feel and how the seating is used each day.", "heart"), detail("Suitable scope", "Review the frame and current condition before work is agreed.", "shield")],
    features: [detail("Sofas and chairs", "Ask about suitable upholstered seating and furniture pieces.", "layers"), detail("Fabric selection", "Review material options available for the project.", "palette"), detail("Finishing details", "Discuss seams, edges, and visible upholstery details.", "sparkles")],
    faqs: [faq("Which furniture can be upholstered?", "Sofas and chairs are common examples, but suitability depends on construction and condition. Share photos so the team can review the piece."), faq("Can I choose the fabric?", "Fabric preferences can be discussed, subject to availability and suitability. Confirm the selected material before work is scheduled."), faq("Can the cushion feel be changed?", "Cushion comfort can be discussed during the review. Options depend on the furniture and agreed scope."), faq("How should I care for new upholstery?", "Care depends on the chosen fabric. Ask for the supplier's guidance for the specific material selected.")],
    displayOrder: 3, featured: false,
  },
  {
    slug: "craftsmanship-and-repair", title: "Craftsmanship & Repair",
    legacy: { title: "Craftsmanship & Repair", shortDescription: "Careful woodworking and skilled repair help preserve the character and everyday usefulness of your furniture.", image: "/images/services/bad01.png" },
    shortDescription: "Review wooden furniture that needs repair or attention, then discuss suitable woodworking, structural, and finishing work for the piece.",
    paragraph: "Furniture can show wear through everyday use. A careful assessment helps identify visible damage, loose joints, worn finishes, and repairs that may be suitable. We discuss the furniture's condition and intended use before confirming a repair scope. The approach depends on its construction, materials, and extent of work required.",
    image: "/images/services/bad01.png", imageAlt: "Wooden bed frame showing solid construction and detailed panels",
    gallery: ["/images/services/wood-furniture.png", "/images/services/port2.png"],
    heroHeading: "Furniture Repair and Craftsmanship", heroIntro: "Talk with us about wooden furniture that needs attention, from loose joints to worn surfaces and finishing details.",
    overviewHeading: "Understand the furniture before repairing it",
    sectionOne: { heading: "Assess the damage and intended use", body: "Describe what has changed, when you noticed it, and whether the furniture is still in use. Photos of the complete piece and close-ups of the affected area help start the conversation.", bullets: ["Share clear photos of the issue", "Mention movement, noise, or instability", "Include approximate age if known"] },
    sectionTwo: { heading: "Agree the repair and finish scope", body: "After reviewing the condition, the team can discuss suitable woodworking or finishing work. Any limits, replacement parts, and finish expectations should be confirmed before the repair is accepted.", bullets: ["Confirm areas to be repaired", "Discuss finish-matching expectations", "Review the quote before work begins"] },
    customHeading: "Prepare a useful repair request", customBody: "Take one photo of the complete furniture piece and closer photos of each affected area. Note its location, access, and whether moving it would be difficult so the team can advise on assessment.",
    benefits: [detail("Informed assessment", "Start by understanding the piece and the issue it has developed.", "award"), detail("Useful scope", "Focus the agreed work on affected areas and intended use.", "hammer"), detail("Finish expectations", "Discuss what can be matched or refreshed for the furniture.", "palette")],
    features: [detail("Loose joints", "Mention movement or instability in frames and connections.", "hammer"), detail("Surface wear", "Share photos of scratches, marks, or worn finish areas.", "sparkles"), detail("Broken components", "Identify damaged rails, panels, or parts where possible.", "layers")],
    faqs: [faq("Can every damaged piece be repaired?", "Not always. Suitability depends on construction, condition, available parts, and the repair required. The team can advise after reviewing it."), faq("Can you match the original finish exactly?", "An exact match may not be possible, especially if the finish has aged. Share photos and discuss expectations before approving work."), faq("What should I send for an assessment?", "Send photos of the full item and close-ups of affected areas, with a short description of the issue and how it is used."), faq("Do I need to bring the furniture in?", "That depends on the item, access, and repair scope. Discuss its location first so the team can advise.")],
    displayOrder: 4, featured: false,
  },
  {
    slug: "delivery-and-installation", title: "Delivery & Installation",
    legacy: { title: "Delivery & Installation", shortDescription: "We coordinate delivery and placement so your new furniture arrives ready to become part of your home.", image: "/images/services/wood-furniture.png" },
    shortDescription: "Coordinate delivery, access, placement, and any agreed assembly for your furniture as part of the project discussion.",
    paragraph: "Furniture delivery involves more than getting a piece to an address. Room access, stairways, door widths, and intended placement help determine what arrangements are needed. We discuss delivery and placement details with you as part of the project. Any assembly or installation work should be confirmed in the quote so expectations are clear.",
    image: "/images/services/wood-furniture.png", imageAlt: "Wooden chair, cabinet, and bookcase ready for a furnished room",
    gallery: ["/images/services/port0.png", "/images/services/port3.png"],
    heroHeading: "Delivery and Furniture Placement", heroIntro: "Discuss access, delivery timing, and where your furniture should be placed before the project is scheduled.",
    overviewHeading: "Plan the route as well as the room",
    sectionOne: { heading: "Check access before delivery", body: "Consider the width and height of doorways, corridors, staircases, and lifts along the route. Share restrictions or building instructions while delivery arrangements are being discussed.", bullets: ["Measure narrow doors and corridors", "Mention stairs, lifts, or restricted parking", "Confirm who will be available at the address"] },
    sectionTwo: { heading: "Agree placement and assembly needs", body: "Tell us where the furniture should be placed and whether assembly is expected. Confirm the exact delivery and installation scope with your project quote.", bullets: ["Identify the room and preferred position", "Discuss agreed assembly work", "Confirm timing and contact details"] },
    customHeading: "Before delivery day", customBody: "Clear the route and intended placement area, protect nearby items where needed, and make sure the agreed contact can be reached. Let us know early if access or timing changes.",
    benefits: [detail("Fewer access surprises", "Share route details so the delivery plan reflects the property.", "truck"), detail("Planned placement", "Tell the team where the furniture should go in the room.", "ruler"), detail("Agreed scope", "Confirm assembly and installation details in advance.", "shield")],
    features: [detail("Address and access", "Share the full address and entry instructions.", "truck"), detail("Room placement", "Identify the intended room and approximate position.", "layers"), detail("On-site contact", "Arrange for someone to coordinate arrival and placement.", "heart")],
    faqs: [faq("Is delivery included with every furniture order?", "Delivery arrangements depend on the project and should be listed in the quote. Confirm the address and any charges before accepting the scope."), faq("Do you assemble furniture at the property?", "Any assembly or installation should be discussed and confirmed as part of the project. Included work can vary by furniture type."), faq("What access details should I share?", "Mention stairs, lifts, narrow doorways, parking restrictions, and building access rules that could affect the route."), faq("Can I change the delivery date?", "Contact the team as early as possible if plans change. A new date depends on the delivery schedule and should be reconfirmed.")],
    displayOrder: 5, featured: false,
  },
  {
    slug: "living-room-furniture", title: "Living Room Furniture",
    shortDescription: "Plan wooden sofas, chairs, and tables for a living room, with proportions and comfort suited to the way your household uses the space.",
    paragraph: "The living room often serves several purposes throughout the day. Furniture needs to feel comfortable, fit the available space, and work together as a room. Najjar Furniture can discuss wooden seating, sofas, and tables for your living area. Share room dimensions and how you use the space so the project can focus on the right pieces and practical details.",
    image: "/images/services/port0.png", imageAlt: "Warm wooden living room with coordinated seating and a coffee table",
    gallery: ["/images/services/port1.png", "/images/services/port2.png"],
    heroHeading: "Wooden Furniture for Living Rooms", heroIntro: "Bring seating, tables, and practical proportions together for the way your living room is used.",
    overviewHeading: "Furniture that works as a room",
    sectionOne: { heading: "Begin with layout and movement", body: "Measure the room and note doors, windows, and circulation paths. These details help you consider sofa and chair placement, table size, and the open floor space you want to retain.", bullets: ["Identify primary seating positions", "Leave comfortable routes through the room", "Consider how people gather and relax"] },
    sectionTwo: { heading: "Coordinate wood, upholstery, and finish", body: "Wooden frames, upholstery, and finishes contribute different textures. Discuss how pieces work together and what maintenance suits your household.", bullets: ["Balance warm wood with fabric texture", "Choose useful table dimensions", "Discuss care for selected materials"] },
    customHeading: "Make a simple room plan", customBody: "Sketch the room with measurements for walls, doors, and windows. Mark the pieces you already own and the paths people walk. This gives the team a practical reference for discussing new furniture.",
    benefits: [detail("Comfortable gathering", "Plan seating around the people who use the room.", "heart"), detail("Better circulation", "Consider walkways before settling on furniture sizes.", "ruler"), detail("Coordinated finishes", "Discuss how wood and upholstery work together.", "palette")],
    features: [detail("Sofas and seating", "Explore suitable wooden-framed sofas and lounge chairs.", "layers"), detail("Tables", "Consider a coffee or side table for daily routines.", "ruler"), detail("Upholstery", "Review fabric and comfort options for seating.", "palette")],
    faqs: [faq("Can I order coordinated sofas and chairs?", "You can discuss a coordinated living room project. The available scope depends on the pieces, dimensions, and agreed finishes."), faq("What measurements are useful for a quote?", "Room dimensions, doorway locations, and approximate placement measurements are useful. Include sizes of existing pieces that will remain."), faq("Can I select upholstery for the seating?", "Fabric and comfort preferences can be discussed, subject to suitable available options for the selected furniture."), faq("Can I start with one piece?", "Yes. Ask about an individual sofa, chair, or table. Share the room context so its size and finish can be considered.")],
    displayOrder: 6, featured: false,
  },
  {
    slug: "dining-furniture", title: "Dining Furniture",
    shortDescription: "Plan a wooden dining table and seating around your room dimensions, household routines, and the number of people you need to accommodate.",
    paragraph: "Dining furniture needs to fit the room and allow people to sit, move, and gather comfortably. Table shape and dimensions should be considered alongside the chairs and clearance around them. Discuss available space, how the table will be used, and the look you prefer. We can help clarify dimensions and finish details for your dining project.",
    image: "/images/services/port3.png", imageAlt: "Round wooden dining table with matching wooden chairs",
    gallery: ["/images/services/port2.png", "/images/services/wood-furniture.png"],
    heroHeading: "Dining Tables and Seating", heroIntro: "Consider the table, chairs, and clearances together for a dining space that works for everyday meals and gatherings.",
    overviewHeading: "A table sized for the room and the people around it",
    sectionOne: { heading: "Plan the table and clearances", body: "Think about how many people usually sit at the table, whether you host guests, and how much room is available when chairs are in use. These details guide the size and arrangement.", bullets: ["Measure the dining area", "Include room for chairs to move", "Consider table shape and everyday use"] },
    sectionTwo: { heading: "Coordinate chairs and finish", body: "Discuss the relationship between table and seating, including wood tone, chair comfort, and finish. A room photo can help guide the conversation.", bullets: ["Review table and chair proportions", "Consider easy-to-maintain surfaces", "Discuss a finish that suits the room"] },
    customHeading: "Measure with the chairs in mind", customBody: "Measure the table footprint and allow room for chairs to pull back. Check the route between the dining area and nearby doors so the furniture does not interrupt normal movement.",
    benefits: [detail("Room-aware sizing", "Consider the table with chairs in use, not just the tabletop.", "ruler"), detail("Comfortable seating", "Discuss chair proportions and comfort alongside the table.", "heart"), detail("Useful surface", "Choose dimensions and finish for everyday meals and gatherings.", "sparkles")],
    features: [detail("Table shape", "Discuss round or other suitable forms for your layout.", "award"), detail("Seating", "Plan chairs in relation to table height and room clearance.", "layers"), detail("Surface finish", "Review available finishes and everyday care needs.", "palette")],
    faqs: [faq("How many people can the table seat?", "Capacity depends on table dimensions, shape, chair size, and spacing. Share your preferred capacity and room measurements."), faq("Can the table be made to a particular size?", "Dimensions can be discussed for your room and intended use. Confirm final measurements with the team before production."), faq("Can chairs be included with the table?", "You can discuss a coordinated table and seating project. Included pieces and finish details will be confirmed in the quote."), faq("How do I care for a wooden dining table?", "Care depends on the finish. Follow the guidance for the selected surface and use coasters or mats where appropriate.")],
    displayOrder: 7, featured: false,
  },
  {
    slug: "bedroom-furniture", title: "Bedroom Furniture",
    shortDescription: "Plan wooden bedroom furniture with dimensions, storage, bedside access, and a finish suited to the room and your daily routine.",
    paragraph: "Bedroom furniture should support rest and daily routines without making a room feel crowded. Bed dimensions, bedside access, and other furniture placement work together. We can discuss wooden beds and related furniture around your room, measurements, and storage needs. Share the layout and pieces you would like to include so the project can be scoped clearly.",
    image: "/images/services/bad01.png", imageAlt: "Wooden bed frame with a paneled headboard and footboard",
    gallery: ["/images/services/wood-furniture.png", "/images/services/port1.png"],
    heroHeading: "Wooden Bedroom Furniture", heroIntro: "Plan bed and storage dimensions around the room, access, and details that make your daily routine easier.",
    overviewHeading: "A restful room starts with a practical layout",
    sectionOne: { heading: "Plan the bed and access", body: "Measure the available space, including door openings and bedside paths. Note whether the bed should leave room for side tables or storage, and share access constraints.", bullets: ["Measure the mattress and frame area", "Allow access around the bed", "Consider doors, windows, and storage"] },
    sectionTwo: { heading: "Coordinate storage and finish", body: "Discuss how much storage you need and where it should sit. Coordinated dimensions and finishes can help the room feel considered.", bullets: ["List items that need storage", "Consider open and enclosed areas", "Review finish choices for the room"] },
    customHeading: "Bring a simple room sketch", customBody: "A rough sketch with room dimensions, door and window locations, and the bed position is useful for an initial conversation. Mark existing pieces you plan to keep.",
    benefits: [detail("Comfortable movement", "Leave practical routes around the bed and storage.", "ruler"), detail("Storage that serves you", "Consider the items and routines storage should support.", "layers"), detail("A coordinated feel", "Discuss finishes across the main bedroom pieces.", "palette")],
    features: [detail("Wooden beds", "Review suitable frame dimensions and design details.", "layers"), detail("Storage furniture", "Discuss cabinets, shelves, or other storage forms.", "shield"), detail("Bedside access", "Consider nearby tables, drawers, and walking space.", "ruler")],
    faqs: [faq("Can you make a bed to fit my mattress?", "Share mattress dimensions and preferences about frame style or height. Confirm final bed dimensions before production."), faq("Can storage be planned with the bed?", "You can discuss a coordinated project that includes suitable storage furniture. Pieces and dimensions depend on the room and scope."), faq("What room measurements should I provide?", "Room dimensions, doorway locations, window placement, and intended bed position are helpful. Note fixed features and furniture that will stay."), faq("Can I choose a bedroom furniture finish?", "Available finish options can be discussed for the project and should be agreed as part of the quote.")],
    displayOrder: 8, featured: false,
  },
];

type ExistingLegacy = Record<string, unknown>;

function isUneditedLegacy(existing: ExistingLegacy, legacy: NonNullable<Profile["legacy"]>) {
  const editorial = existing.editorial && typeof existing.editorial === "object"
    ? existing.editorial as Record<string, unknown>
    : {};
  const created = existing.createdAt instanceof Date ? existing.createdAt.getTime() : new Date(String(existing.createdAt)).getTime();
  const updated = existing.updatedAt instanceof Date ? existing.updatedAt.getTime() : new Date(String(existing.updatedAt)).getTime();
  const emptyArray = (value: unknown) => Array.isArray(value) && value.length === 0;
  return existing.title === legacy.title
    && existing.status === "PUBLISHED"
    && existing.shortDescription === legacy.shortDescription
    && existing.image === legacy.image
    && existing.mainDescription === "<p>" + legacy.shortDescription + "</p>"
    && existing.heroHeading === legacy.title
    && existing.heroImage === legacy.image
    && emptyArray(existing.faqs)
    && emptyArray(editorial.sections)
    && emptyArray(editorial.benefits)
    && emptyArray(editorial.features)
    && emptyArray(editorial.customSections)
    && Number.isFinite(created) && created === updated;
}

function getLocalImagePaths(value: unknown, paths = new Set<string>()): string[] {
  if (Array.isArray(value)) value.forEach((entry) => getLocalImagePaths(entry, paths));
  else if (value && typeof value === "object") Object.values(value).forEach((entry) => getLocalImagePaths(entry, paths));
  else if (typeof value === "string" && value.startsWith("/images/")) paths.add(value);
  return [...paths];
}

function createContent(profile: Profile) {
  const slug = profile.slug;
  const gallery = profile.gallery.map((src, index) => imageInfo(
    src,
    "Najjar Furniture " + profile.title.toLowerCase() + " example " + (index + 1),
  ));
  const processId = "process-" + slug;
  return ServiceContentSchema.parse({
    title: profile.title,
    slug,
    shortDescription: profile.shortDescription,
    mainDescription: "<p>" + profile.paragraph + "</p>",
    badge: "Najjar Furniture",
    heroHeading: profile.heroHeading,
    heroIntro: profile.heroIntro,
    heroCtaText: "Get a Quote",
    image: profile.image,
    imageAlt: profile.imageAlt,
    imagePublicId: "",
    heroImage: profile.image,
    heroImagePublicId: "",
    supportingImages: gallery,
    status: "PUBLISHED",
    displayOrder: profile.displayOrder,
    featured: profile.featured,
    editorial: {
      overviewHeading: profile.overviewHeading,
      overviewParagraphs: [profile.paragraph],
      sections: [
        { id: "brief-" + slug, heading: profile.sectionOne.heading, body: "<p>" + profile.sectionOne.body + "</p>", bullets: profile.sectionOne.bullets, imagePosition: "right", layout: "text" },
        { id: "details-" + slug, heading: profile.sectionTwo.heading, body: "<p>" + profile.sectionTwo.body + "</p>", bullets: profile.sectionTwo.bullets, image: gallery[0], imagePosition: "right", layout: "split" },
      ],
      highlightsHeading: "Project details to consider",
      highlights: profile.sectionOne.bullets,
      benefitsHeading: "Benefits",
      benefits: profile.benefits,
      featuresHeading: "What to discuss",
      features: profile.features,
      customSections: [{
        id: processId,
        heading: profile.customHeading,
        body: "<p>" + profile.customBody + "</p>",
        bullets: profile.sectionTwo.bullets,
        imagePosition: "right",
        layout: "text",
      }],
      sectionOrder: ["overview", "sections", "highlights", "benefits", "features", "custom:" + processId, "faqs"],
    },
    faqs: profile.faqs,
    seo: {
      title: profile.title + " | Najjar Furniture",
      description: profile.shortDescription,
      keywords: [profile.title.toLowerCase(), "wooden furniture", "Najjar Furniture"],
      canonicalUrl: getCanonicalUrl("/services/" + slug),
      ogTitle: profile.title + " | Najjar Furniture",
      ogDescription: profile.shortDescription,
      ogImage: profile.image,
      ogImagePublicId: "",
    },
  });
}

function checkAssets(content: unknown) {
  for (const path of getLocalImagePaths(content)) {
    if (!existsSync(resolve(process.cwd(), "public", path.slice(1)))) {
      throw new Error("Seed asset does not exist: " + path);
    }
  }
}

async function seedServices() {
  const apply = process.argv.includes("--apply") && !process.argv.includes("--dry-run");
  const confirmedDevelopment = process.argv.includes("--development");
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  const target = new URL(uri);
  const databaseName = decodeURIComponent(target.pathname.replace(/^\//, "")).toLowerCase();
  const targetName = (target.hostname + " " + databaseName).toLowerCase();
  if (apply && (targetName.includes("production") || /(^|[._-])prod([._-]|$)/.test(targetName))) {
    throw new Error("Refusing to seed a database whose host or database name indicates production.");
  }
  if (apply && (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production")) {
    throw new Error("Refusing to seed while the environment is marked as production.");
  }
  if (apply && !confirmedDevelopment) {
    throw new Error("Writes require both --apply and --development after confirming this is a non-production database.");
  }

  const seeds = profiles.map((profile) => {
    const content = createContent(profile);
    checkAssets(content);
    return { profile, content };
  });

  console.log((apply ? "APPLY PREVIEW" : "DRY RUN") + ": " + seeds.length + " complete service records");
  await dbConnect();
  try {
    const slugs = seeds.map(({ content }) => content.slug);
    const existingDocs = await Service.find({ slug: { $in: slugs } }).lean();
    const existingBySlug = new Map<string, ExistingLegacy>(
      existingDocs.map((record) => [record.slug, record as unknown as ExistingLegacy]),
    );
    const plan = seeds.map(({ profile, content }) => {
      const existing = existingBySlug.get(content.slug);
      if (!existing) return { profile, content, action: "insert" as const };
      if (profile.legacy && isUneditedLegacy(existing, profile.legacy)) return { profile, content, action: "enrich-legacy" as const };
      return { profile, content, action: "preserve-existing" as const };
    });

    for (const entry of plan) {
      console.log(
        entry.action + " | " + entry.content.title + " (" + entry.content.slug + ") | "
        + entry.content.editorial.sections.length + " sections + " + entry.content.editorial.customSections.length
        + " custom | " + entry.content.editorial.benefits.length + " benefits | "
        + entry.content.editorial.features.length + " features | " + entry.content.faqs.length + " FAQs",
      );
    }

    if (!apply) {
      console.log("Dry run complete. No records were changed. Use --apply --development only after confirming this is a non-production database.");
      return;
    }

    let inserted = 0;
    let enriched = 0;
    let preserved = 0;
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        inserted = 0;
        enriched = 0;
        preserved = 0;
        for (const entry of plan) {
          if (entry.action === "preserve-existing") {
            preserved += 1;
            continue;
          }
          if (entry.action === "enrich-legacy") {
            const previous = existingBySlug.get(entry.content.slug);
            const result = await Service.collection.updateOne(
              {
                slug: entry.content.slug,
                status: "PUBLISHED",
                mainDescription: "<p>" + entry.profile.legacy!.shortDescription + "</p>",
                updatedAt: previous?.updatedAt,
              },
              { $set: entry.content },
              { session },
            );
            if (result.modifiedCount === 1) enriched += 1;
            else preserved += 1;
            continue;
          }
          const result = await Service.collection.updateOne(
            { slug: entry.content.slug },
            { $setOnInsert: entry.content },
            { upsert: true, session },
          );
          if (result.upsertedCount === 1) inserted += 1;
          else preserved += 1;
        }
      });
    } finally {
      await session.endSession();
    }
    console.log("Seed committed. Inserted: " + inserted + "; enriched unchanged legacy records: " + enriched + "; preserved existing records: " + preserved + ".");
  } finally {
    await mongoose.disconnect();
  }
}

seedServices().catch((error) => {
  console.error("Service seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
  void mongoose.disconnect();
});

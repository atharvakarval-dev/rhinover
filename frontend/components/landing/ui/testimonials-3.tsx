import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/landing/ui/avatar";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  image: string;
};

const testimonials: Testimonial[] = [
  {
    quote: "Finally, we have one place to see what is happening across sales. Everything is instantly connected.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    name: "Sarah Jenkins",
    role: "VP Sales",
    company: "Northstar",
  },
  {
    quote: "Rhinover fits our process instead of forcing us to redesign it. We were up and running in a single day.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    name: "David Chen",
    role: "Operations",
    company: "Vertex",
  },
  {
    quote: "The team stopped losing follow-ups across WhatsApp and spreadsheets. It's transformed our pipeline.",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    name: "Maria Garcia",
    role: "Founder",
    company: "Elevate",
  },
];

function DecorIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 size-3.5 shrink-0 -translate-x-[calc(50%+0.5px)] -translate-y-[calc(50%+0.5px)] stroke-1 text-[#ebebeb]",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function QuoteIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  );
}

export function TestimonialsSection() {
  return (
    <div className="mx-auto grid w-full gap-8 md:grid-cols-3 md:gap-6 mt-4 md:mt-0">
      {testimonials.map((testimonial, index) => (
        <TestimonialCard
          index={index}
          key={testimonial.name}
          testimonial={testimonial}
        />
      ))}
    </div>
  );
}

function TestimonialCard({
  testimonial,
  index,
  className,
  ...props
}: React.ComponentProps<"figure"> & {
  testimonial: Testimonial;
  index: number;
}) {
  const { quote, name, role, company, image } = testimonial;

  return (
    <figure
      className={cn(
        "group relative flex flex-col justify-between gap-6 px-8 pt-8 pb-6 md:translate-y-[calc(3rem*var(--t-card-index))] bg-[#ffffff]",
        className,
      )}
      style={
        {
          "--t-card-index": index,
        } as React.CSSProperties
      }
      {...props}
    >
      {/* Decorative extension lines using Rhinover hairline borders */}
      <div className="absolute -inset-y-4 -left-px w-px bg-[#ebebeb]" />
      <div className="absolute -inset-y-4 -right-px w-px bg-[#ebebeb]" />
      <div className="absolute -inset-x-4 -top-px h-px bg-[#ebebeb]" />
      <div className="absolute -right-4 -bottom-px -left-4 h-px bg-[#ebebeb]" />
      
      {/* Actual card borders */}
      <div className="absolute inset-0 border border-[#ebebeb] rounded-[2px] pointer-events-none" />
      
      <DecorIcon />

      <blockquote className="flex gap-4 relative z-10">
        <QuoteIcon
          aria-hidden="true"
          className="size-6 shrink-0 stroke-1 text-[#a1c2c6]"
        />

        <p className="flex-1 font-normal text-[15px] text-[#354d51] leading-relaxed">
          {quote}
        </p>
      </blockquote>

      <figcaption className="flex items-center gap-3 relative z-10">
        <Avatar className="size-10 rounded-full border border-[#ebebeb]">
          <AvatarImage alt={`${name}'s profile picture`} src={image} />
          <AvatarFallback className="bg-[#fffcf6] text-[#032125]">{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <cite className="font-medium text-[#032125] text-sm not-italic">
            {name}
          </cite>
          <p className="text-[#354d51] text-xs">
            {role}, <span className="text-[#032125] font-medium">{company}</span>
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export default TestimonialsSection;

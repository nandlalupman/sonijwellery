import { business } from "@/lib/content";
export function Contact() {
  return (
    <div className="businessLinks">
      <a href={"mailto:" + business.email}>{business.email}</a>
      <a href={"tel:" + business.phone.replaceAll(" ", "")}>{business.phone}</a>
    </div>
  );
}

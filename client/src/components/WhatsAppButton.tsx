import { MessageCircle } from "lucide-react";

export default function WhatsAppButton() {
  const phoneNumber = "5511999999999";
  const message = encodeURIComponent(
    "Olá! Gostaria de fazer um pedido na Pizzaria Sabor Supremo. 🍕"
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 hover:shadow-xl transition-all duration-300 animate-bounce-subtle group"
      aria-label="Falar no WhatsApp"
    >
      <MessageCircle className="w-7 h-7 fill-white" />
      {/* Tooltip */}
      <span className="absolute right-16 bg-foreground text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
        Fale conosco!
      </span>
    </a>
  );
}

import { LayoutGrid, Camera, Mic, MessageCircle } from "lucide-react";
export const statusCls: Record<string, string> = { pending: "b-warn", approved: "b-blue", rejected: "b-bad", delivered: "b-ok" };
export const srcIcon: Record<string, any> = { catalog: LayoutGrid, photo: Camera, audio: Mic, whatsapp: MessageCircle };

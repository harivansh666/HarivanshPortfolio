"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Send, CheckCircle } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function ContactForm() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setSending(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      console.log("Contact:", values);
      setSent(true);
      reset();
      toast.success("Message sent! I'll get back to you soon.");
    } catch {
      toast.error("Failed to send. Please email me directly.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4 p-8 rounded-2xl bg-success/5 border border-success/20">
        <CheckCircle size={28} className="text-success" />
        <div>
          <h3 className="font-semibold text-text mb-1">Message received!</h3>
          <p className="text-text-muted text-sm">
            Thanks for reaching out. I&apos;ll reply within 24 hours.
          </p>
        </div>
        <button
          onClick={() => setSent(false)}
          className="text-sm text-text-subtle hover:text-text-muted transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Name *</label>
          <input {...register("name")} className="input" placeholder="Your name" />
          {errors.name && <p className="text-danger text-xs mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Email *</label>
          <input {...register("email")} type="email" className="input" placeholder="you@example.com" />
          {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
        </div>
      </div>
      <div>
        <label className="label">Subject *</label>
        <input {...register("subject")} className="input" placeholder="What's this about?" />
        {errors.subject && <p className="text-danger text-xs mt-1">{errors.subject.message}</p>}
      </div>
      <div>
        <label className="label">Message *</label>
        <textarea
          {...register("message")}
          className="input resize-none"
          rows={5}
          placeholder="Tell me about your project or what's on your mind..."
        />
        {errors.message && <p className="text-danger text-xs mt-1">{errors.message.message}</p>}
      </div>
      <button type="submit" disabled={sending} className="btn-primary w-full justify-center py-3">
        {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        {sending ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}

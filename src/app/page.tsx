"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  CheckCircle, 
  HelpCircle, 
  ChevronDown, 
  Sparkles, 
  UploadCloud, 
  Users, 
  Clock, 
  Code,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import ResumePreview from "@/components/ResumePreview";

// FAQ Items
const faqs = [
  {
    question: "Do I need to have projects or internships to use Resume99?",
    answer: "Absolutely not! Resume99 is specifically designed for students, freshers, backbenchers, and those building their very first resume. We don't ask you to 'list your technical skills' or 'write achievements'. Instead, we ask simple questions about the subjects you studied, activities you participated in, and simple things you built. Our AI (powered by Gemini) translates these into structured, recruiter-ready skills, projects, and achievements."
  },
  {
    question: "What is the Overleaf TEX source code, and why is it included?",
    answer: "LaTeX is the gold standard for technical and academic resumes because it produces pixel-perfect spacing and is 100% ATS-friendly. Overleaf is a free online LaTeX editor. We provide you with the raw source code of your resume, meaning you can copy-paste it into Overleaf at any time in the future and edit it yourself for free. You aren't locked into a subscription model!"
  },
  {
    question: "Why does it cost ₹99?",
    answer: "Resume builders online charge hefty monthly subscriptions (often ₹500–₹1000/month) or lock downloads behind paywalls. We believe every student should have access to a top-tier resume. We charge a flat, one-time fee of ₹99 to cover AI processing costs and the human review process, ensuring a professional, error-free resume is accessible to everyone."
  },
  {
    question: "How does the payment and delivery flow work?",
    answer: "After completing our 11-question flow, your resume content is immediately generated. To download the final PDF and Overleaf TEX code, you pay ₹99 via UPI and upload a screenshot of the transaction. A human reviewer then checks the resume for formatting, grammar, and alignment. Within 24 hours, the verified resume is delivered to your dashboard and emailed directly to you."
  },
  {
    question: "Is the resume really ATS-friendly?",
    answer: "Yes. The resume is built using Jake's Resume template, which is the most widely recommended, single-column, clean-text layout on GitHub and Reddit. It contains zero tables, graphics, or complex formatting that confuse Applicant Tracking Systems (ATS), ensuring your resume parses perfectly when applying to major tech firms and startups."
  }
];

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#111111] selection:bg-indigo-100 selection:text-[#4F46E5]">
      
      {/* Navigation */}
      <header className="border-b border-gray-200/50 bg-[#FAF9F6]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-indigo-600">
            <span className="bg-indigo-600 text-white rounded-md p-1.5 flex items-center justify-center shadow-sm">
              <FileText className="w-5 h-5" />
            </span>
            <span>Resume<span className="text-gray-900 font-sans font-black">99</span></span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
              Admin Portal
            </Link>
            <Link 
              href="/build" 
              className="text-sm font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm hover:shadow transition-all duration-200 flex items-center gap-1.5"
            >
              Build My Resume
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24 border-b border-gray-200/30">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Created for Students & Freshers</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] font-serif">
              Get an ATS-Friendly Resume for <span className="text-indigo-600 relative inline-block">₹99</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-600 font-medium max-w-xl mx-auto lg:mx-0">
              Answer a few simple questions. We'll transform your academic journey into a professional, internship-ready resume.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link 
                href="/build" 
                className="w-full sm:w-auto text-center font-semibold px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-base rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
              >
                Build My Resume
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button 
                onClick={() => setShowPreviewModal(true)}
                className="w-full sm:w-auto text-center font-semibold px-8 py-4 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-base rounded-xl shadow-sm hover:shadow transition-all duration-200"
              >
                See Sample Resume
              </button>
            </div>

            {/* WhatsApp call CTA */}
            <div className="mt-8 p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100/80 text-left max-w-lg flex items-start gap-3.5 shadow-sm">
              <span className="bg-emerald-600 text-white p-2 rounded-xl flex items-center justify-center shadow-sm mt-0.5">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97-1.861-1.867-4.335-2.894-6.97-2.895-5.437 0-9.87 4.373-9.875 9.804-.002 1.778.475 3.514 1.385 5.027L1.936 21.8l6.195-1.613c1.556.848 3.084 1.285 4.516 1.285zm11.367-7.632c-.301-.15-1.781-.879-2.056-.979-.275-.1-.475-.15-.675.15-.2.3-.775.979-.95 1.179-.175.2-.35.225-.65.075-.3-.15-1.265-.467-2.41-1.485-.89-.797-1.49-1.78-1.665-2.08-.175-.3-.018-.462.13-.61.135-.133.3-.35.45-.525.15-.175.2-.3.3-.5s.05-.375-.025-.525C10.1 7.21 9.5 5.74 9.25 5.14c-.244-.589-.493-.51-.675-.52-.172-.007-.368-.012-.563-.012-.196 0-.513.073-.781.362-.268.29-1.024 1.001-1.024 2.441 0 1.44 1.049 2.829 1.195 3.029.146.2 2.064 3.151 5.001 4.426.698.303 1.243.484 1.668.618.701.223 1.34.192 1.844.117.562-.083 1.781-.728 2.031-1.43.25-.701.25-1.301.175-1.43-.075-.129-.275-.204-.575-.354z"/>
                </svg>
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase text-emerald-800 tracking-wider">Build Directly via Call</p>
                <p className="text-sm text-gray-700 leading-normal mt-0.5 font-medium">
                  Don't want to type? Get your resume built directly over a phone call or WhatsApp interview for the same ₹99!
                </p>
                <a 
                  href="https://wa.me/917981517197?text=Hi%2C%20I%20want%20to%20build%20my%20resume%20directly%20over%20a%20call%20with%20an%2520expert."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 mt-2 hover:underline"
                >
                  Message +91 7981517197 on WhatsApp
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Checkmarks / Trust factors */}
            <div className="pt-4 flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-3 text-sm font-semibold text-gray-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>ATS Friendly</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Human Reviewed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Overleaf Source Included</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Internship Ready</span>
              </div>
            </div>
          </div>
          
          {/* Right Preview */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Elegant Background Glow */}
            <div className="absolute -inset-1.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl blur-xl opacity-20 max-w-[420px] w-full aspect-[1/1.414]"></div>
            <div className="relative w-full max-w-[390px] transform hover:scale-[1.02] transition-transform duration-300">
              <ResumePreview />
              <div className="absolute bottom-4 left-4 right-4 bg-black/85 backdrop-blur-md text-white py-3 px-4 rounded-xl flex items-center justify-between shadow-2xl">
                <div>
                  <p className="text-xs font-bold font-serif uppercase tracking-wider text-indigo-400">Industry Standard</p>
                  <p className="text-sm font-bold mt-0.5">Jake's Resume Template</p>
                </div>
                <div className="text-xs bg-indigo-600 px-2.5 py-1 rounded-md font-semibold">
                  ATS-Ready
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </section>

      {/* Value Trust Grid */}
      <section className="py-12 bg-white border-y border-gray-200/50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div className="p-4">
              <p className="text-3xl font-extrabold text-indigo-600 font-serif">100%</p>
              <p className="text-sm font-semibold text-gray-500 mt-1">ATS Friendly Layout</p>
            </div>
            <div className="p-4 pt-8 md:pt-4">
              <p className="text-3xl font-extrabold text-indigo-600 font-serif">₹99</p>
              <p className="text-sm font-semibold text-gray-500 mt-1">Flat Price, No Subscriptions</p>
            </div>
            <div className="p-4 pt-8 md:pt-4">
              <p className="text-3xl font-extrabold text-indigo-600 font-serif">24 hrs</p>
              <p className="text-sm font-semibold text-gray-500 mt-1">Guaranteed Delivery</p>
            </div>
            <div className="p-4 pt-8 md:pt-4">
              <p className="text-3xl font-extrabold text-indigo-600 font-serif">1-on-1</p>
              <p className="text-sm font-semibold text-gray-500 mt-1">Expert Human Review</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 md:py-28 max-w-5xl mx-auto px-4">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-serif font-bold tracking-tight">How It Works</h2>
          <p className="text-gray-500 font-medium">Four simple steps to double your interview callbacks.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-[45px] left-[15%] right-[15%] h-[2px] bg-gray-200 z-0"></div>
          
          {/* Step 1 */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold font-serif text-lg shadow-sm">
              1
            </div>
            <h3 className="font-bold text-lg">Answer Questions</h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              No technical terminology. Tell us what projects you built, what subjects you took, and what you did.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold font-serif text-lg shadow-sm">
              2
            </div>
            <h3 className="font-bold text-lg">Upload Payment</h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              Pay the flat ₹99 via UPI (Google Pay, PhonePe, Paytm) and upload your payment receipt screenshot.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold font-serif text-lg shadow-sm">
              3
            </div>
            <h3 className="font-bold text-lg">Human Review</h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              An expert checks your AI-generated resume to fix bullet phrasing, spacing, and grammar.
            </p>
          </div>

          {/* Step 4 */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold font-serif text-lg shadow-sm">
              4
            </div>
            <h3 className="font-bold text-lg">Receive Resume</h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              Get your high-converting PDF resume and the Overleaf source code ready for your next application.
            </p>
          </div>
          
        </div>
      </section>

      {/* Core Promise Banner */}
      <section className="py-16 md:py-20 bg-indigo-600 text-white rounded-3xl max-w-5xl mx-4 md:mx-auto px-6 md:px-12 mb-24 relative overflow-hidden shadow-xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500 rounded-full blur-3xl opacity-50"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl text-center md:text-left">
            <h3 className="text-2xl md:text-3xl font-bold font-serif">Our Core Product Promise</h3>
            <p className="text-indigo-100 font-medium">
              We know writing resumes is hard when you have no formal internships or high-end projects. Resume99 is designed specifically to frame your academic achievements in a professional way, reviewed by humans, for the cost of a cup of coffee.
            </p>
          </div>
          <Link 
            href="/build" 
            className="w-full md:w-auto text-center font-bold px-8 py-4 bg-white text-indigo-600 hover:bg-gray-50 rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            Create My Resume Now
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 bg-white border-t border-gray-200/50">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-serif font-bold tracking-tight">Frequently Asked Questions</h2>
            <p className="text-gray-500 font-medium">Everything you need to know about the ₹99 resume builder.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div key={index} className="border border-gray-200 rounded-xl overflow-hidden bg-[#FAF9F6]/50">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full text-left px-6 py-5 flex items-center justify-between font-bold text-gray-900 hover:bg-gray-50/50 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden bg-white border-t border-gray-150"
                      >
                        <p className="px-6 py-5 text-sm text-[#666666] leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 text-center text-sm text-[#666666]">
        <div className="max-w-6xl mx-auto px-4 space-y-4">
          <p className="font-serif font-bold text-gray-900 text-base">Resume99</p>
          <p>© {new Date().getFullYear()} Resume99. All rights reserved.</p>
          <div className="flex justify-center gap-6 text-xs font-semibold">
            <Link href="/" className="hover:underline">Terms of Service</Link>
            <span>•</span>
            <Link href="/" className="hover:underline">Privacy Policy</Link>
            <span>•</span>
            <Link href="/admin" className="hover:underline">Admin Login</Link>
          </div>
        </div>
      </footer>

      {/* Sample Resume Modal */}
      <AnimatePresence>
        {showPreviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPreviewModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            ></motion.div>
            
            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative max-w-xl w-full bg-[#FAF9F6] p-6 rounded-2xl shadow-2xl z-10 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-3">
                <div>
                  <h3 className="font-serif font-bold text-lg">Jake's Resume Template</h3>
                  <p className="text-xs text-[#666666] mt-0.5">This is exactly how your generated PDF will look.</p>
                </div>
                <button 
                  onClick={() => setShowPreviewModal(false)}
                  className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-lg shadow-sm"
                >
                  Close
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
                <ResumePreview />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

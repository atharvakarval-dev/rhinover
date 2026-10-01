"use client";

import React, { useState } from "react";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/landing/ui/button";

export default function OnboardingPage() {
  const [step, setStep] = useState(0);

  // Form states
  const [formData, setFormData] = useState({
    businessName: "",
    industry: "",
    teamSize: "",
    currentTools: "",
    improve: "",
    workflow: "",
  });

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const workflows = [
    "Sales",
    "Recruitment",
    "Real Estate",
    "Education",
    "Immigration",
    "Professional Services",
    "Manufacturing",
    "Custom",
  ];

  return (
    <div className="min-h-screen bg-cream-warm flex flex-col">
      {/* Simple Header */}
      <header className="px-6 py-6 border-b border-charcoal-100 flex justify-between items-center bg-white/50 backdrop-blur-sm fixed top-0 left-0 right-0 z-10">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logos/logo-4.png"
            alt="Rhinover"
            width={32}
            height={32}
            className="object-contain"
          />
          <span className="text-lg font-medium tracking-tight text-spruce-900">
            Rhinover
          </span>
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-spruce-mist hover:text-spruce-900 transition-colors"
        >
          Cancel
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 mt-20">
        <div className="w-full max-w-xl">
          {/* Progress Indicator */}
          <div className="flex items-center justify-between mb-12 px-2 md:px-8">
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step >= num
                      ? "bg-spruce-900 text-white"
                      : "bg-charcoal-100 text-spruce-mist"
                  }`}
                >
                  {step > num ? (
                    <CheckCircle2 className="w-5 h-5 text-verdant-300" />
                  ) : (
                    num
                  )}
                </div>
                {num < 3 && (
                  <div
                    className={`w-16 md:w-32 h-1 mx-2 md:mx-4 rounded-full transition-colors ${
                      step > num ? "bg-spruce-900" : "bg-charcoal-100"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-charcoal-100"
              >
                <h2 className="text-3xl font-medium text-spruce-900 mb-2">
                  How do you want to get started?
                </h2>
                <p className="text-spruce-mist mb-8">
                  Choose the path that works best for your business.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Link
                    href="/register"
                    className="bg-white border border-charcoal-100 hover:border-spruce-900 transition-colors rounded-xl p-6 flex flex-col items-start cursor-pointer group"
                  >
                    <h3 className="text-xl font-semibold text-spruce-900 mb-3">
                      Use Rhinover
                    </h3>
                    <p className="text-spruce-mist mb-8 flex-1">
                      Start with our ready-to-use CRM.
                    </p>
                    <span className="font-medium text-spruce-900 group-hover:text-verdant-400 flex items-center">
                      Start Free <ArrowRight className="w-4 h-4 ml-1" />
                    </span>
                  </Link>
                  <div
                    className="bg-spruce-900 border border-spruce-900 rounded-xl p-6 flex flex-col items-start cursor-pointer group"
                    onClick={() => setStep(1)}
                  >
                    <h3 className="text-xl font-semibold text-white mb-3">
                      Build Custom
                    </h3>
                    <p className="text-spruce-200 mb-8 flex-1">
                      We&apos;ll design and build Rhinover around your exact
                      workflow.
                    </p>
                    <span className="font-medium text-verdant-300 group-hover:text-white flex items-center transition-colors">
                      Talk to Us <ArrowRight className="w-4 h-4 ml-1" />
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-charcoal-100"
              >
                <h2 className="text-3xl font-medium text-spruce-900 mb-2">
                  Tell us about your business
                </h2>
                <p className="text-spruce-mist mb-8">
                  Help us understand what you are building.
                </p>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-spruce-900 mb-1.5">
                      Business name
                    </label>
                    <input
                      type="text"
                      className="w-full h-11 px-4 rounded-[2px] border border-charcoal-100 bg-charcoal-mist focus:outline-none focus:ring-2 focus:ring-verdant-300 focus:bg-white transition-all text-spruce-900"
                      placeholder="Acme Inc."
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-spruce-900 mb-1.5">
                        Industry
                      </label>
                      <input
                        type="text"
                        className="w-full h-11 px-4 rounded-[2px] border border-charcoal-100 bg-charcoal-mist focus:outline-none focus:ring-2 focus:ring-verdant-300 focus:bg-white transition-all text-spruce-900"
                        placeholder="E.g. Real Estate"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-spruce-900 mb-1.5">
                        Team size
                      </label>
                      <select className="w-full h-11 px-4 rounded-[2px] border border-charcoal-100 bg-charcoal-mist focus:outline-none focus:ring-2 focus:ring-verdant-300 focus:bg-white transition-all text-spruce-900">
                        <option value="">Select size</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="200+">200+</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-spruce-900 mb-1.5">
                      Current CRM / tools
                    </label>
                    <input
                      type="text"
                      className="w-full h-11 px-4 rounded-[2px] border border-charcoal-100 bg-charcoal-mist focus:outline-none focus:ring-2 focus:ring-verdant-300 focus:bg-white transition-all text-spruce-900"
                      placeholder="Spreadsheets, Hubspot, etc."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-spruce-900 mb-1.5">
                      What do you want to improve?
                    </label>
                    <textarea
                      className="w-full p-4 rounded-[2px] border border-charcoal-100 bg-charcoal-mist focus:outline-none focus:ring-2 focus:ring-verdant-300 focus:bg-white transition-all min-h-[100px] resize-y text-spruce-900"
                      placeholder="Briefly describe your biggest bottleneck..."
                    />
                  </div>
                </div>

                <div className="mt-10 flex justify-end">
                  <Button
                    onClick={nextStep}
                    className="bg-spruce-900 text-white hover:bg-spruce-700 rounded-full px-8 h-12 text-base font-medium shadow-none"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-charcoal-100"
              >
                <h2 className="text-3xl font-medium text-spruce-900 mb-2">
                  Tell us how you work
                </h2>
                <p className="text-spruce-mist mb-8">
                  Select the primary workflow for your business.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {workflows.map((wf) => (
                    <div
                      key={wf}
                      onClick={() => setFormData({ ...formData, workflow: wf })}
                      className={`p-4 rounded-[2px] border-2 cursor-pointer transition-all ${
                        formData.workflow === wf
                          ? "border-spruce-900 bg-cream-warm"
                          : "border-charcoal-100 hover:border-spruce-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-medium ${formData.workflow === wf ? "text-spruce-900" : "text-spruce-mist"}`}
                        >
                          {wf}
                        </span>
                        {formData.workflow === wf && (
                          <CheckCircle2 className="w-5 h-5 text-spruce-900" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex justify-between items-center">
                  <button
                    onClick={prevStep}
                    className="text-spruce-mist hover:text-spruce-900 font-medium flex items-center transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </button>
                  <Button
                    onClick={nextStep}
                    disabled={!formData.workflow}
                    className="bg-spruce-900 text-white hover:bg-spruce-700 disabled:opacity-50 rounded-full px-8 h-12 text-base font-medium shadow-none"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-charcoal-100 text-center"
              >
                <div className="w-20 h-20 bg-verdant-whisper rounded-full flex items-center justify-center mx-auto mb-6">
                  <Image
                    src="/logos/logo-4.png"
                    alt="Rhinover"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                </div>
                <h2 className="text-3xl font-medium text-spruce-900 mb-4">
                  What happens next
                </h2>
                <p className="text-lg text-spruce-mist mb-10 max-w-md mx-auto">
                  We&apos;ll map Rhinover around your workflow and show you
                  exactly what your custom system could look like.
                </p>

                <div className="flex flex-col gap-4 max-w-xs mx-auto">
                  <Button
                    onClick={() => (window.location.href = "/")}
                    className="w-full bg-verdant-300 text-spruce-900 hover:bg-verdant-300 hover:ring-4 hover:ring-verdant-300 rounded-full h-14 text-base font-medium shadow-none transition-shadow"
                  >
                    Build My CRM
                  </Button>
                  <button
                    onClick={prevStep}
                    className="text-spruce-mist hover:text-spruce-900 text-sm font-medium transition-colors"
                  >
                    Go back
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

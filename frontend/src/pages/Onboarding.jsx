import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { Sparkles, ArrowRight, ArrowLeft, Plus, X, Briefcase, MapPin, DollarSign } from "lucide-react";

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    preferredRole: "",
    experienceLevel: "mid",
    skills: [],
    preferredCountries: [],
    preferredCities: [],
    workMode: "remote",
    expectedSalary: "",
    employmentType: "full-time",
    noticePeriod: "",
    workAuthorization: "",
    languages: [],
  });

  // Local helper states for tag inputs
  const [skillInput, setSkillInput] = useState("");
  const [countryInput, setCountryInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [langInput, setLangInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "expectedSalary" || name === "noticePeriod" ? (value === "" ? "" : Number(value)) : value,
    }));
    setError("");
  };

  // Tag list helpers
  const addTag = (field, value, setter) => {
    if (!value.trim()) return;
    const trimmed = value.trim();
    if (!formData[field].includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], trimmed],
      }));
    }
    setter("");
  };

  const removeTag = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const nextStep = () => {
    if (step === 1 && !formData.preferredRole) {
      setError("Please specify your preferred job role.");
      return;
    }
    setError("");
    setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Upsert profile data
      await api.post("/profile", {
        ...formData,
        expectedSalary: formData.expectedSalary ? Number(formData.expectedSalary) : undefined,
        noticePeriod: formData.noticePeriod ? Number(formData.noticePeriod) : 0,
      });

      // Redirect to resume page as step 2
      navigate("/resumes");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#FFF4DE] p-4 md:p-8 text-[#1C1917]">
      <div className="w-full max-w-2xl z-10 py-8">
        {/* Wizard Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#1C1917] border border-[#292524] mb-4 shadow-md">
            <Sparkles className="h-6 w-6 text-[#F59E0B]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1C1917] tracking-tight">
            Complete Your Profile
          </h1>
          <p className="text-[#78716C] text-sm mt-2">
            Configure your matching preferences to receive accurate job recommendations.
          </p>

          {/* Step indicators */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step ? "w-8 bg-[#1C1917]" : s < step ? "w-5 bg-[#047857]" : "w-4 bg-[#DECFC0]"
                }`}
              ></div>
            ))}
          </div>
        </div>

        <Card className="p-6 md:p-8">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 text-xs md:text-sm mb-6 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* STEP 1: Core Preferences */}
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-3 mb-2">
                  <Briefcase className="h-5 w-5 text-[#B45309]" />
                  <h3 className="text-base font-bold text-[#1C1917]">Job Target & Experience</h3>
                </div>

                <Input
                  id="preferredRole"
                  name="preferredRole"
                  label="Preferred Job Role / Title"
                  type="text"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={formData.preferredRole}
                  onChange={handleInputChange}
                  required
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs md:text-sm font-semibold text-[#292524]">Experience Level</label>
                  <div className="grid grid-cols-5 bg-[#F5E8D0]/80 rounded-xl p-1 border border-[#EADBCA]">
                    {["entry", "mid", "senior", "lead", "executive"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, experienceLevel: level }))}
                        className={`py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                          formData.experienceLevel === level
                            ? "bg-white text-[#1C1917] shadow-xs"
                            : "text-[#78716C] hover:text-[#1C1917]"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Skills Tag Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs md:text-sm font-semibold text-[#292524]">Core Skills</label>
                  <div className="flex gap-2">
                    <Input
                      id="skillInput"
                      type="text"
                      placeholder="e.g. React, Node.js, Docker"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag("skills", skillInput, setSkillInput))}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addTag("skills", skillInput, setSkillInput)}
                      className="px-4"
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 bg-[#FAF3E5] border border-[#E5D7BF] text-[#78350F] text-xs font-medium px-3 py-1 rounded-lg"
                      >
                        {skill}
                        <button type="button" onClick={() => removeTag("skills", idx)} className="hover:text-[#1C1917] cursor-pointer">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Location Choices */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-3 mb-2">
                  <MapPin className="h-5 w-5 text-[#B45309]" />
                  <h3 className="text-base font-bold text-[#1C1917]">Location Preferences</h3>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs md:text-sm font-semibold text-[#292524]">Preferred Countries</label>
                  <div className="flex gap-2">
                    <Input
                      id="countryInput"
                      placeholder="e.g. United States, Germany"
                      value={countryInput}
                      onChange={(e) => setCountryInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag("preferredCountries", countryInput, setCountryInput))}
                    />
                    <Button type="button" variant="secondary" onClick={() => addTag("preferredCountries", countryInput, setCountryInput)}>
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.preferredCountries.map((c, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 bg-[#FAF3E5] border border-[#E5D7BF] text-[#78350F] text-xs font-medium px-3 py-1 rounded-lg">
                        {c}
                        <button type="button" onClick={() => removeTag("preferredCountries", idx)} className="hover:text-[#1C1917] cursor-pointer">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs md:text-sm font-semibold text-[#292524]">Preferred Cities</label>
                  <div className="flex gap-2">
                    <Input
                      id="cityInput"
                      placeholder="e.g. Berlin, New York, Remote"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag("preferredCities", cityInput, setCityInput))}
                    />
                    <Button type="button" variant="secondary" onClick={() => addTag("preferredCities", cityInput, setCityInput)}>
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.preferredCities.map((c, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 bg-[#FAF3E5] border border-[#E5D7BF] text-[#78350F] text-xs font-medium px-3 py-1 rounded-lg">
                        {c}
                        <button type="button" onClick={() => removeTag("preferredCities", idx)} className="hover:text-[#1C1917] cursor-pointer">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs md:text-sm font-semibold text-[#292524]">Work Mode</label>
                    <select
                      name="workMode"
                      value={formData.workMode}
                      onChange={handleInputChange}
                      className="rounded-xl bg-white border border-[#DECFC0] py-2.5 px-3.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-colors cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="remote">Remote Only</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">Onsite</option>
                      <option value="any">Open to Any</option>
                    </select>
                  </div>

                  <Input
                    id="workAuthorization"
                    name="workAuthorization"
                    label="Work Authorization / Visa Status"
                    type="text"
                    placeholder="e.g. US Citizen, EU Permit"
                    value={formData.workAuthorization}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Compensation & Languages */}
            {step === 3 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-3 mb-2">
                  <DollarSign className="h-5 w-5 text-[#B45309]" />
                  <h3 className="text-base font-bold text-[#1C1917]">Compensation & Terms</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    id="expectedSalary"
                    name="expectedSalary"
                    label="Expected Annual Salary ($)"
                    type="number"
                    placeholder="e.g. 120000"
                    value={formData.expectedSalary}
                    onChange={handleInputChange}
                  />

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs md:text-sm font-semibold text-[#292524]">Employment Type</label>
                    <select
                      name="employmentType"
                      value={formData.employmentType}
                      onChange={handleInputChange}
                      className="rounded-xl bg-white border border-[#DECFC0] py-2.5 px-3.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-colors cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                </div>

                <Input
                  id="noticePeriod"
                  name="noticePeriod"
                  label="Notice Period (in Days)"
                  type="number"
                  placeholder="e.g. 30 (0 for immediate)"
                  value={formData.noticePeriod}
                  onChange={handleInputChange}
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs md:text-sm font-semibold text-[#292524]">Spoken Languages</label>
                  <div className="flex gap-2">
                    <Input
                      id="langInput"
                      placeholder="e.g. English, French, Spanish"
                      value={langInput}
                      onChange={(e) => setLangInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag("languages", langInput, setLangInput))}
                    />
                    <Button type="button" variant="secondary" onClick={() => addTag("languages", langInput, setLangInput)}>
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.languages.map((l, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 bg-[#FAF3E5] border border-[#E5D7BF] text-[#78350F] text-xs font-medium px-3 py-1 rounded-lg">
                        {l}
                        <button type="button" onClick={() => removeTag("languages", idx)} className="hover:text-[#1C1917] cursor-pointer">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex justify-between items-center mt-6 border-t border-[#EADBCA] pt-6">
              {step > 1 ? (
                <Button type="button" variant="secondary" onClick={prevStep} iconBefore={<ArrowLeft className="h-4 w-4" />}>
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <Button type="button" variant="primary" onClick={nextStep} iconAfter={<ArrowRight className="h-4 w-4" />}>
                  Continue
                </Button>
              ) : (
                <Button type="submit" variant="primary" loading={loading}>
                  Complete Onboarding
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;

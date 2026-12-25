
"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Section =
  | "circular"
  | "institution"
  | "attachment"
  | "job"
  | "about"
  | "advertisement";

type ContentItem = {
  id: string;
  title: string;
  content_type: string;
  status?: string;
  created_at: string;
};

type Institution = {
  id: string;
  institution_name: string;
  institution_type: string;
  county: string;
  town_location: string | null;
  physical_address: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
  logo_path: string | null;
  is_verified: boolean;
  is_active: boolean;
};
type JobOpportunity = {
  id: string;
  job_title: string;
  organization: string;
  county: string;
  employment_type: string;
  application_deadline: string;
  status: string;
  created_at: string;
};
type Ad = {
  id: string;
  title: string;
  placement: string;
  is_active: boolean;
};

type InstitutionForm = {
  institution_name: string;
  institution_type: string;
  county: string;
  town_location: string;
  physical_address: string;
  phone: string;
  email: string;
  website_url: string;
  is_verified: boolean;
  is_active: boolean;
};

const emptyForm: InstitutionForm = {
  institution_name: "",
  institution_type: "Public",
  county: "",
  town_location: "",
  physical_address: "",
  phone: "",
  email: "",
  website_url: "",
  is_verified: true,
  is_active: true,
};

const counties = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet",
  "Embu", "Garissa", "Homa Bay", "Isiolo", "Kajiado",
  "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga",
  "Kisii", "Kisumu", "Kitui", "Kwale", "Laikipia",
  "Lamu", "Machakos", "Makueni", "Mandera", "Marsabit",
  "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi",
  "Nakuru", "Nandi", "Narok", "Nyamira", "Nyandarua",
  "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River",
  "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu",
  "Vihiga", "Wajir", "West Pokot",
];

export default function ContentManagementPage() {
  const [activeSection, setActiveSection] = useState<Section>("circular");
  const [content, setContent] = useState<ContentItem[]>([]);
  const [jobs, setJobs] = useState<JobOpportunity[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
const [editingJob, setEditingJob] = useState<JobOpportunity | null>(null);
const [jobTitle, setJobTitle] = useState("");
const [jobDescription, setJobDescription] = useState("");
const [jobResponsibilities, setJobResponsibilities] = useState("");
const [jobQualifications, setJobQualifications] = useState("");
const [jobOrganization, setJobOrganization] = useState("");
const [jobCounty, setJobCounty] = useState("");
const [jobTown, setJobTown] = useState("");
const [jobPhysicalAddress, setJobPhysicalAddress] = useState("");
const [jobEmployerWebsite, setJobEmployerWebsite] = useState("");
const [jobEmploymentType, setJobEmploymentType] = useState("Permanent");
const [jobVacancies, setJobVacancies] = useState("1");
const [jobApplicationMethod, setJobApplicationMethod] = useState("Online");
const [jobApplicationUrl, setJobApplicationUrl] = useState("");
const [jobApplicationEmail, setJobApplicationEmail] = useState("");
const [jobApplicationInstructions, setJobApplicationInstructions] = useState("");
const [jobApplicationDeadline, setJobApplicationDeadline] = useState("");
const [jobFeatured, setJobFeatured] = useState(false);
const [jobStatus, setJobStatus] = useState("draft");
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [adminName, setAdminName] = useState("Administrator");
const [showCircularForm, setShowCircularForm] = useState(false);
const [editingCircular, setEditingCircular] = useState<ContentItem | null>(null);
const [circularTitle, setCircularTitle] = useState("");
const [circularSummary, setCircularSummary] = useState("");
const [circularBody, setCircularBody] = useState("");
const [circularStatus, setCircularStatus] = useState<"draft" | "published">("draft");
const [circularFile, setCircularFile] = useState<File | null>(null);
const [showAttachmentForm, setShowAttachmentForm] = useState(false);
const [editingAttachment, setEditingAttachment] = useState<ContentItem | null>(null);

const [attachmentTitle, setAttachmentTitle] = useState("");
const [attachmentSummary, setAttachmentSummary] = useState("");
const [attachmentCourse, setAttachmentCourse] = useState("");
const [attachmentLevel, setAttachmentLevel] = useState("");
const [attachmentBody, setAttachmentBody] = useState("");
const [attachmentOrganization, setAttachmentOrganization] = useState("");
const [attachmentLocation, setAttachmentLocation] = useState("");
const [attachmentDeadline, setAttachmentDeadline] = useState("");
const [attachmentUrl, setAttachmentUrl] = useState("");
const [attachmentStatus, setAttachmentStatus] = useState<"draft" | "published">("draft");
const [existingAttachment, setExistingAttachment] = useState("");
  const [showInstitutionForm, setShowInstitutionForm] = useState(false);
  const [editingInstitution, setEditingInstitution] =
    useState<Institution | null>(null);
  const [institutionForm, setInstitutionForm] =
    useState<InstitutionForm>(emptyForm);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError("");

    const [contentResult, institutionsResult, adsResult, jobsResult] =
  await Promise.all([
    supabase
      .from("site_content")
      .select("id,title,content_type,status,created_at")
      .order("created_at", { ascending: false }),

    supabase
      .from("institutions")
      .select(
        "id,institution_name,institution_type,county,town_location,physical_address,phone,email,website_url,logo_path,is_verified,is_active"
      )
      .order("institution_name"),

    supabase
      .from("homepage_ads")
      .select("id,title,placement,is_active")
      .order("created_at", { ascending: false }),

    supabase
      .from("job_opportunities")
      .select(
        "id,job_title,organization,county,employment_type,application_deadline,status,created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

   if (
  contentResult.error ||
  institutionsResult.error ||
  adsResult.error ||
  jobsResult.error
) {
      setError(
       contentResult.error?.message ||
  institutionsResult.error?.message ||
  adsResult.error?.message ||
  jobsResult.error?.message ||
  "Unable to load website content."
      );
    } else {
      setContent(contentResult.data || []);
      setInstitutions(institutionsResult.data || []);
      setAds(adsResult.data || []);
      setJobs(jobsResult.data || []);
    }

    setLoading(false);
  }, []);
  function openNewJobForm() {
  setEditingJob(null);
  setJobTitle("");
  setJobDescription("");
  setJobResponsibilities("");
  setJobQualifications("");
  setJobOrganization("");
  setJobCounty("");
  setJobTown("");
  setJobPhysicalAddress("");
  setJobEmployerWebsite("");
  setJobEmploymentType("Permanent");
  setJobVacancies("1");
  setJobApplicationMethod("Online");
  setJobApplicationUrl("");
  setJobApplicationEmail("");
  setJobApplicationInstructions("");
  setJobApplicationDeadline("");
  setJobFeatured(false);
  setJobStatus("draft");
  setError("");
  setMessage("");
  setShowJobForm(true);
}
function openNewCircularForm() {
  setEditingCircular(null);
  setCircularTitle("");
  setCircularSummary("");
  setCircularBody("");
  setCircularStatus("draft");
  setCircularFile(null);
  setExistingAttachment("");
  setError("");
  setMessage("");
  setShowCircularForm(true);
}

async function saveJob(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setSaving(true);
  setError("");
  setMessage("");

  try {
    const jobData = {
      job_title: jobTitle.trim(),
      job_description: jobDescription.trim(),
      responsibilities: jobResponsibilities.trim() || null,
      qualifications: jobQualifications.trim() || null,
      organization: jobOrganization.trim(),
      county: jobCounty,
      town_location: jobTown.trim() || null,
      physical_address: jobPhysicalAddress.trim() || null,
      employer_website: jobEmployerWebsite.trim() || null,
      employment_type: jobEmploymentType,
      vacancies: jobVacancies ? Number(jobVacancies) : null,
      application_method: jobApplicationMethod,
      application_url: jobApplicationUrl.trim() || null,
      application_email: jobApplicationEmail.trim() || null,
      application_instructions:
        jobApplicationInstructions.trim() || null,
      application_deadline: jobApplicationDeadline,
      is_featured: jobFeatured,
      status: jobStatus,
      published_at:
        jobStatus === "published"
          ? new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    };

    if (editingJob) {
      const { error } = await supabase
        .from("job_opportunities")
        .update(jobData)
        .eq("id", editingJob.id);

      if (error) throw error;

      setMessage("Job opportunity updated successfully.");
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase
        .from("job_opportunities")
        .insert({
          ...jobData,
          created_by: user?.id || null,
        });

      if (error) throw error;

      setMessage("Job opportunity created successfully.");
    }

    setShowJobForm(false);
    setEditingJob(null);

    await loadContent();
  } catch (err: any) {
    setError(err.message || "Unable to save job opportunity.");
  } finally {
    setSaving(false);
  }
}

async function openEditJobForm(job: JobOpportunity) {
  const { data, error } = await supabase
    .from("job_opportunities")
    .select("*")
    .eq("id", job.id)
    .single();

  if (error) {
    setError(error.message);
    return;
  }

  setEditingJob(job);
  setJobTitle(data.job_title || "");
  setJobDescription(data.job_description || "");
  setJobResponsibilities(data.responsibilities || "");
  setJobQualifications(data.qualifications || "");
  setJobOrganization(data.organization || "");
  setJobCounty(data.county || "");
  setJobTown(data.town_location || "");
  setJobPhysicalAddress(data.physical_address || "");
  setJobEmployerWebsite(data.employer_website || "");
  setJobEmploymentType(data.employment_type || "Permanent");
  setJobVacancies(
    data.vacancies !== null ? String(data.vacancies) : ""
  );
  setJobApplicationMethod(data.application_method || "Online");
  setJobApplicationUrl(data.application_url || "");
  setJobApplicationEmail(data.application_email || "");
  setJobApplicationInstructions(data.application_instructions || "");
  setJobApplicationDeadline(data.application_deadline || "");
  setJobFeatured(data.is_featured || false);
  setJobStatus(data.status || "draft");

  setError("");
  setMessage("");
  setShowJobForm(true);
}

async function saveJob(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setSaving(true);
  setError("");
  setMessage("");

  try {
    const jobData = {
      job_title: jobTitle.trim(),
      job_description: jobDescription.trim(),
      responsibilities: jobResponsibilities.trim() || null,
      qualifications: jobQualifications.trim() || null,
      organization: jobOrganization.trim(),
      county: jobCounty,
      town_location: jobTown.trim() || null,
      physical_address: jobPhysicalAddress.trim() || null,
      employer_website: jobEmployerWebsite.trim() || null,
      employment_type: jobEmploymentType,
      vacancies: jobVacancies ? Number(jobVacancies) : null,
      application_method: jobApplicationMethod,
      application_url: jobApplicationMethod === "Online"
        ? jobApplicationUrl.trim() || null : null,
      application_email: jobApplicationMethod === "Email"
        ? jobApplicationEmail.trim() || null : null,
      application_instructions:
        jobApplicationMethod === "Physical"
          ? jobApplicationInstructions.trim() || null
          : jobApplicationInstructions.trim() || null,
      application_deadline: jobApplicationDeadline,
      is_featured: jobFeatured,
      status: jobStatus,
      published_at:
        jobStatus === "published"
          ? new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    };

    if (editingJob) {
      const { error } = await supabase
        .from("job_opportunities")
        .update(jobData)
        .eq("id", editingJob.id);

      if (error) throw error;
      setMessage("Job opportunity updated successfully.");
    } else {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from("job_opportunities")
        .insert({
          ...jobData,
          created_by: user?.id || null,
        });

      if (error) throw error;
      setMessage("Job opportunity created successfully.");
    }

    setShowJobForm(false);
    setEditingJob(null);
    await loadContent();
  } catch (err: any) {
    setError(err.message || "Unable to save job opportunity.");
  } finally {
    setSaving(false);
  }
}

async function openEditJobForm(job: JobOpportunity) {
  const { data, error } = await supabase
    .from("job_opportunities")
    .select("*")
    .eq("id", job.id)
    .single();

  if (error) {
    setError(error.message);
    return;
  }

  setEditingJob(job);
  setJobTitle(data.job_title || "");
  setJobDescription(data.job_description || "");
  setJobResponsibilities(data.responsibilities || "");
  setJobQualifications(data.qualifications || "");
  setJobOrganization(data.organization || "");
  setJobCounty(data.county || "");
  setJobTown(data.town_location || "");
  setJobPhysicalAddress(data.physical_address || "");
  setJobEmployerWebsite(data.employer_website || "");
  setJobEmploymentType(data.employment_type || "Permanent");
  setJobVacancies(
    data.vacancies !== null ? String(data.vacancies) : ""
  );
  setJobApplicationMethod(data.application_method || "Online");
  setJobApplicationUrl(data.application_url || "");
  setJobApplicationEmail(data.application_email || "");
  setJobApplicationInstructions(data.application_instructions || "");
  setJobApplicationDeadline(data.application_deadline || "");
  setJobFeatured(data.is_featured || false);
  setJobStatus(data.status || "draft");

  setError("");
  setMessage("");
  setShowJobForm(true);
}

async function changeJobStatus(
  job: JobOpportunity,
  status: "draft" | "published" | "archived"
) {
  setError("");
  setMessage("");

  const { error } = await supabase
    .from("job_opportunities")
    .update({
      status,
      published_at:
        status === "published"
          ? new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", job.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage(`Job opportunity ${status} successfully.`);
  await loadContent();
}

async function deleteJob(job: JobOpportunity) {
  const confirmed = window.confirm(
    `Permanently delete "${job.job_title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  setError("");
  setMessage("");

  const { error } = await supabase
    .from("job_opportunities")
    .delete()
    .eq("id", job.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage("Job opportunity deleted successfully.");
  await loadContent();
}

async function openEditCircularForm(item: ContentItem) {
  const { data, error } = await supabase
    .from("site_content")
    .select("*")
    .eq("id", item.id)
    .single();

  if (error) {
    setError(error.message);
    return;
  }

  setEditingCircular(item);
  setCircularTitle(data.title || "");
  setCircularSummary(data.summary || "");
  setCircularBody(data.body || "");
  setCircularStatus(data.status === "published" ? "published" : "draft");
  setExistingAttachment(data.attachment_path || "");
  setCircularFile(null);
  setError("");
  setMessage("");
  setShowCircularForm(true);
}

async function saveCircular(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setSaving(true);
  setError("");
  setMessage("");

  try {
    let attachmentPath = existingAttachment || null;

    if (circularFile) {
      if (circularFile.type !== "application/pdf") {
        throw new Error("Please select a PDF document.");
      }

      if (circularFile.size > 5 * 1024 * 1024) {
        throw new Error("The PDF must not exceed 5 MB.");
      }

      const filePath = `circulars/${crypto.randomUUID()}.pdf`;

      const { error: uploadError } = await supabase.storage
        .from("Site-Documents")
        .upload(filePath, circularFile, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("Site-Documents")
        .getPublicUrl(filePath);

      attachmentPath = data.publicUrl;
    }

    const circularData = {
      content_type: "circular",
      title: circularTitle.trim(),
      summary: circularSummary.trim() || null,
      body: circularBody.trim() || null,
      attachment_path: attachmentPath,
      status: circularStatus,
      published_at:
        circularStatus === "published"
          ? new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    };

    if (editingCircular) {
      const { error: updateError } = await supabase
        .from("site_content")
        .update(circularData)
        .eq("id", editingCircular.id);

      if (updateError) throw updateError;

      setMessage("Circular updated successfully.");
    } else {
      const { error: insertError } = await supabase
        .from("site_content")
        .insert(circularData);

      if (insertError) throw insertError;

      setMessage("Circular created successfully.");
    }

    setShowCircularForm(false);
    setEditingCircular(null);
    setCircularFile(null);

    await loadContent();
  } catch (err: any) {
    setError(err.message || "Unable to save circular.");
  } finally {
    setSaving(false);
  }
}

async function changeCircularStatus(
  item: ContentItem,
  status: "draft" | "published" | "archived"
) {
  setError("");
  setMessage("");

  const { error } = await supabase
    .from("site_content")
    .update({
      status,
      published_at:
        status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage(`Circular ${status} successfully.`);
  await loadContent();
}

async function deleteCircular(item: ContentItem) {
  if (!window.confirm(`Delete "${item.title}" permanently?`)) return;

  const { error } = await supabase
    .from("site_content")
    .delete()
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage("Circular deleted successfully.");
  await loadContent();
}

function openNewAttachmentForm() {
  setEditingAttachment(null);
  setAttachmentTitle("");
  setAttachmentSummary("");
  setAttachmentBody("");
  setAttachmentOrganization("");
  setAttachmentLocation("");
  setAttachmentDeadline("");
  setAttachmentUrl("");
  setAttachmentStatus("draft");
  setError("");
  setMessage("");
  setShowAttachmentForm(true);
}

async function openEditAttachmentForm(item: ContentItem) {
  const { data, error } = await supabase
    .from("site_content")
    .select("*")
    .eq("id", item.id)
    .single();

  if (error) {
    setError(error.message);
    return;
  }

  setEditingAttachment(item);
  setAttachmentTitle(data.title || "");
  setAttachmentSummary(data.summary || "");
  setAttachmentBody(data.body || "");
  setAttachmentOrganization(data.organization || "");
  setAttachmentLocation(data.location || "");
  setAttachmentDeadline(
    data.deadline ? new Date(data.deadline).toISOString().slice(0, 16) : ""
  );
  setAttachmentUrl(data.external_url || "");
  setAttachmentStatus(data.status === "published" ? "published" : "draft");

  setError("");
  setMessage("");
  setShowAttachmentForm(true);
}

async function saveAttachment(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setSaving(true);
  setError("");
  setMessage("");

  try {
    const attachmentData = {
      content_type: "attachment",
      title: attachmentTitle.trim(),
      summary: attachmentSummary.trim() || null,
      body: attachmentBody.trim() || null,
      organization: attachmentOrganization.trim() || null,
      location: attachmentLocation.trim() || null,
      deadline: attachmentDeadline
        ? new Date(attachmentDeadline).toISOString()
        : null,
      external_url: attachmentUrl.trim() || null,
      status: attachmentStatus,
      published_at:
        attachmentStatus === "published"
          ? new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    };

    if (editingAttachment) {
      const { error } = await supabase
        .from("site_content")
        .update(attachmentData)
        .eq("id", editingAttachment.id);

      if (error) throw error;

      setMessage("Industrial attachment opportunity updated successfully.");
    } else {
      const { error } = await supabase
        .from("site_content")
        .insert(attachmentData);

      if (error) throw error;

      setMessage("Industrial attachment opportunity created successfully.");
    }

    setShowAttachmentForm(false);
    setEditingAttachment(null);

    await loadContent();
  } catch (err: any) {
    setError(err.message || "Unable to save attachment opportunity.");
  } finally {
    setSaving(false);
  }
}

async function changeAttachmentStatus(
  item: ContentItem,
  status: "draft" | "published" | "archived"
) {
  setError("");
  setMessage("");

  const { error } = await supabase
    .from("site_content")
    .update({
      status,
      published_at:
        status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage(`Attachment opportunity ${status} successfully.`);
  await loadContent();
}

async function deleteAttachment(item: ContentItem) {
  if (!window.confirm(`Delete "${item.title}" permanently?`)) return;

  const { error } = await supabase
    .from("site_content")
    .delete()
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  setMessage("Attachment opportunity deleted successfully.");
  await loadContent();
}

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/admin/login";
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role,full_name")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        window.location.href = "/admin/login";
        return;
      }

      setAdminName(profile.full_name || "Administrator");
      await loadContent();
    }

    checkAdmin();
  }, [loadContent]);

  const sections: {
    id: Section;
    title: string;
    description: string;
    icon: string;
    count: number;
  }[] = [
    {
      id: "circular",
      title: "Circulars",
      description: "Publish official notices and circulars.",
      icon: "📄",
      count: content.filter((item) => item.content_type === "circular").length,
    },
    {
      id: "institution",
      title: "TVET Institutions",
      description: "Manage the Kenyan TVET institution directory.",
      icon: "🏫",
      count: institutions.length,
    },
    {
      id: "attachment",
      title: "Industrial Attachment",
      description: "Publish attachment opportunities.",
      icon: "🧰",
      count: content.filter((item) => item.content_type === "attachment").length,
    },
    {
      id: "job",
      title: "Job Opportunities",
      description: "Publish jobs and career opportunities.",
      icon: "💼",
      count: jobs.length,
    },
    {
      id: "about",
      title: "About Us",
      description: "Manage information about TVETOne.",
      icon: "ℹ️",
      count: content.filter((item) => item.content_type === "about").length,
    },
    {
      id: "advertisement",
      title: "Advertisements",
      description: "Manage homepage and page advertisements.",
      icon: "📢",
      count: ads.length,
    },
  ];

  const selectedSection = sections.find(
    (section) => section.id === activeSection
  );

  const selectedContentType =
    activeSection === "circular"
      ? "circular"
      : activeSection === "attachment"
        ? "attachment"
        : activeSection === "job"
          ? "job"
          : activeSection === "about"
            ? "about"
            : "";

  const visibleContent = content.filter(
    (item) => item.content_type === selectedContentType
  );

  function openNewInstitutionForm() {
    setEditingInstitution(null);
    setInstitutionForm(emptyForm);
    setLogoFile(null);
    setMessage("");
    setError("");
    setShowInstitutionForm(true);
  }

  function openEditInstitutionForm(institution: Institution) {
    setEditingInstitution(institution);
    setInstitutionForm({
      institution_name: institution.institution_name,
      institution_type: institution.institution_type,
      county: institution.county,
      town_location: institution.town_location || "",
      physical_address: institution.physical_address || "",
      phone: institution.phone || "",
      email: institution.email || "",
      website_url: institution.website_url || "",
      is_verified: institution.is_verified,
      is_active: institution.is_active,
    });
    setLogoFile(null);
    setMessage("");
    setError("");
    setShowInstitutionForm(true);
  }

  async function uploadInstitutionLogo(file: File) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Please upload a JPG, PNG, or WEBP image.");
    }

    if (file.size > 2 * 1024 * 1024) {
      throw new Error("The logo must be smaller than 2 MB.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const filePath = `${crypto.randomUUID()}/${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("Institution-Logos")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("Institution-Logos")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleInstitutionSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      let logoPath = editingInstitution?.logo_path || null;

      if (logoFile) {
        logoPath = await uploadInstitutionLogo(logoFile);
      }

      const institutionData = {
        institution_name: institutionForm.institution_name.trim(),
        institution_type: institutionForm.institution_type,
        county: institutionForm.county,
        town_location: institutionForm.town_location.trim() || null,
        physical_address: institutionForm.physical_address.trim() || null,
        phone: institutionForm.phone.trim() || null,
        email: institutionForm.email.trim() || null,
        website_url: institutionForm.website_url.trim() || null,
        logo_path: logoPath,
        is_verified: institutionForm.is_verified,
        is_active: institutionForm.is_active,
        updated_at: new Date().toISOString(),
      };

      if (editingInstitution) {
        const { error: updateError } = await supabase
          .from("institutions")
          .update(institutionData)
          .eq("id", editingInstitution.id);

        if (updateError) throw updateError;

        setMessage("Institution details updated successfully.");
      } else {
        const { error: insertError } = await supabase
          .from("institutions")
          .insert(institutionData);

        if (insertError) throw insertError;

        setMessage("Institution added successfully.");
      }

      setShowInstitutionForm(false);
      setEditingInstitution(null);
      setInstitutionForm(emptyForm);
      setLogoFile(null);

      await loadContent();
    } catch (err: any) {
      setError(err.message || "Unable to save institution.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleInstitution(
    institution: Institution,
    field: "is_verified" | "is_active"
  ) {
    setError("");
    setMessage("");

    const newValue = !institution[field];

    const { error: updateError } = await supabase
      .from("institutions")
      .update({
        [field]: newValue,
        updated_at: new Date().toISOString(),
      })
      .eq("id", institution.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage(
      field === "is_verified"
        ? `Institution ${newValue ? "verified" : "unverified"}.`
        : `Institution ${newValue ? "activated" : "deactivated"}.`
    );

    await loadContent();
  }

  async function deleteInstitution(institution: Institution) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${institution.institution_name}? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("institutions")
      .delete()
      .eq("id", institution.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessage("Institution deleted successfully.");
    await loadContent();
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-blue-950 px-6 py-5 text-white">
        <div>
          <h1 className="text-xl font-bold">
            TVET<span className="text-orange-400">One</span>
          </h1>
          <p className="text-xs text-blue-200">
            Content Management Centre
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
        >
          ← Back to Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-5 md:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-orange-600">
              Welcome, {adminName}
            </p>
            <h2 className="mt-1 text-3xl font-bold text-blue-950">
              Content Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage the information displayed across the public TVETOne website.
            </p>
          </div>

          <button
            onClick={loadContent}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id);
                setShowInstitutionForm(false);
                setError("");
                setMessage("");
              }}
              className={`rounded-xl border p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                activeSection === section.id
                  ? "border-orange-400 bg-orange-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="text-3xl">{section.icon}</span>
                <span className="rounded-full bg-blue-950 px-3 py-1 text-sm font-bold text-white">
                  {section.count}
                </span>
              </div>

              <h3 className="mt-4 font-bold text-blue-950">
                {section.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {section.description}
              </p>
            </button>
          ))}
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-blue-950">
                {selectedSection?.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage this section of the public website.
              </p>
            </div>

            {activeSection === "institution" && !showInstitutionForm && (
              <button
                onClick={openNewInstitutionForm}
                className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
              >
                + Add Institution
              </button>
            )}
            {activeSection === "circular" && !showCircularForm && (
  <button
    onClick={openNewCircularForm}
    className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
  >
    + Add Circular
  </button>
  
)}

{activeSection === "attachment" && !showAttachmentForm && (
  <button
    onClick={openNewAttachmentForm}
    className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
  >
    + Add Opportunity
  </button>
)}
{activeSection === "job" && !showJobForm && (
  <button
    onClick={openNewJobForm}
    className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
  >
    + Add Job Opportunity
  </button>
)}

          </div>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {message}
            </div>
          )}

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading content...
            </p>
          
) : activeSection === "attachment" ? (
  showAttachmentForm ? (
    <form
      onSubmit={saveAttachment}
      className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
    >
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-bold text-blue-950">
          {editingAttachment ? "Edit Attachment Opportunity" : "Add Industrial Attachment Opportunity"}
        </h4>
        <button
          type="button"
          onClick={() => setShowAttachmentForm(false)}
          className="text-sm font-medium text-slate-500 hover:text-red-600"
        >
          ✕ Close
        </button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Opportunity Title *
        </label>
        <input
          required
          value={attachmentTitle}
          onChange={(e) => setAttachmentTitle(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="e.g. Industrial Attachment – Fashion Design"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Course *
        </label>
        <input
          required
          value={attachmentCourse}
          onChange={(e) => setAttachmentCourse(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="e.g. Fashion Design"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Qualification Level *
        </label>
        <select
          required
          value={attachmentLevel}
          onChange={(e) => setAttachmentLevel(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        >
          <option value="">Select Level</option>
          <option value="Level 4">Level 4</option>
          <option value="Level 5">Level 5</option>
          <option value="Level 6">Level 6</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Organization
        </label>
        <input
          value={attachmentOrganization}
          onChange={(e) => setAttachmentOrganization(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Organization offering the opportunity"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Location
        </label>
        <input
          value={attachmentLocation}
          onChange={(e) => setAttachmentLocation(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="e.g. Nakuru"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Short Summary
        </label>
        <textarea
          rows={3}
          value={attachmentSummary}
          onChange={(e) => setAttachmentSummary(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Brief description of the opportunity"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Full Details and Application Instructions
        </label>
        <textarea
          rows={6}
          value={attachmentBody}
          onChange={(e) => setAttachmentBody(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Enter requirements and application instructions..."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Application Deadline
        </label>
        <input
          type="datetime-local"
          value={attachmentDeadline}
          onChange={(e) => setAttachmentDeadline(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Application Link
        </label>
        <input
          type="url"
          value={attachmentUrl}
          onChange={(e) => setAttachmentUrl(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="https://example.com/apply"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Publication Status
        </label>
        <select
          value={attachmentStatus}
          onChange={(e) =>
            setAttachmentStatus(e.target.value as "draft" | "published")
          }
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        >
          <option value="draft">Save as Draft</option>
          <option value="published">Publish Immediately</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
        >
          {saving ? "Saving..." : editingAttachment ? "Update Opportunity" : "Save Opportunity"}
        </button>

        <button
          type="button"
          onClick={() => setShowAttachmentForm(false)}
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
        >
          Cancel
        </button>
      </div>
    </form>
  ) : visibleContent.length === 0 ? (
    <div className="rounded-lg bg-slate-50 p-10 text-center">
      <p className="font-semibold text-slate-700">
        No attachment opportunities have been added yet.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Use Add Opportunity to create your first entry.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {visibleContent.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
        >
          <div>
            <p className="font-semibold text-blue-950">{item.title}</p>
            <p className="mt-1 text-xs text-slate-500">
              {item.status} · {new Date(item.created_at).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => openEditAttachmentForm(item)}
              className="rounded bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"
            >
              Edit
            </button>

            {item.status !== "published" && (
              <button
                onClick={() => changeAttachmentStatus(item, "published")}
                className="rounded bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800"
              >
                Publish
              </button>
            )}

            {item.status === "published" && (
              <button
                onClick={() => changeAttachmentStatus(item, "draft")}
                className="rounded bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
              >
                Unpublish
              </button>
            )}

            {item.status !== "archived" && (
              <button
                onClick={() => changeAttachmentStatus(item, "archived")}
                className="rounded bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Archive
              </button>
            )}

            <button
              onClick={() => deleteAttachment(item)}
              className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
) : activeSection === "circular" ? (

  showCircularForm ? (
    <form
      onSubmit={saveCircular}
      className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
    >
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-bold text-blue-950">
          {editingCircular ? "Edit Circular" : "Create New Circular"}
        </h4>
        <button
          type="button"
          onClick={() => setShowCircularForm(false)}
          className="text-sm font-medium text-slate-500 hover:text-red-600"
        >
          ✕ Close
        </button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Circular Title *
        </label>
        <input
          required
          value={circularTitle}
          onChange={(e) => setCircularTitle(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Enter circular title"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Short Summary
        </label>
        <textarea
          rows={2}
          value={circularSummary}
          onChange={(e) => setCircularSummary(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Briefly describe this circular"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Circular Details
        </label>
        <textarea
          rows={7}
          value={circularBody}
          onChange={(e) => setCircularBody(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Enter the full circular information..."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Attach PDF Document
        </label>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setCircularFile(e.target.files?.[0] || null)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        />
        <p className="mt-1 text-xs text-slate-500">
          PDF only. Maximum size: 5 MB.
        </p>

        {existingAttachment && !circularFile && (
          <a
            href={existingAttachment}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm font-semibold text-blue-700 underline"
          >
            View existing attachment
          </a>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Publication Status
        </label>
        <select
          value={circularStatus}
          onChange={(e) =>
            setCircularStatus(e.target.value as "draft" | "published")
          }
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        >
          <option value="draft">Save as Draft</option>
          <option value="published">Publish Immediately</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : circularStatus === "published"
              ? "Publish Circular"
              : "Save Draft"}
        </button>

        <button
          type="button"
          onClick={() => setShowCircularForm(false)}
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
        >
          Cancel
        </button>
      </div>
    </form>
  ) : visibleContent.length === 0 ? (
    <div className="rounded-lg bg-slate-50 p-10 text-center">
      <p className="font-semibold text-slate-700">
        No circulars have been added yet.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Create your first circular using the Add Circular button.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {visibleContent.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
        >
          <div>
            <p className="font-semibold text-blue-950">{item.title}</p>
            <p className="mt-1 text-xs text-slate-500">
              {item.status} ·{" "}
              {new Date(item.created_at).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => openEditCircularForm(item)}
              className="rounded bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"
            >
              Edit
            </button>

            {item.status !== "published" && (
              <button
                onClick={() => changeCircularStatus(item, "published")}
                className="rounded bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800"
              >
                Publish
              </button>
            )}

            {item.status === "published" && (
              <button
                onClick={() => changeCircularStatus(item, "draft")}
                className="rounded bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
              >
                Unpublish
              </button>
            )}

            {item.status !== "archived" && (
              <button
                onClick={() => changeCircularStatus(item, "archived")}
                className="rounded bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Archive
              </button>
            )}

            <button
              onClick={() => deleteCircular(item)}
              className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
  
) : activeSection === "job" ? (
  showJobForm ? (
    <form
      onSubmit={saveJob}
      className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
    >
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-bold text-blue-950">
          {editingJob ? "Edit Job Opportunity" : "Add Job Opportunity"}
        </h4>
        <button
          type="button"
          onClick={() => {
            setShowJobForm(false);
            setEditingJob(null);
          }}
          className="text-sm font-medium text-slate-500 hover:text-red-600"
        >
          ✕ Close
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Job Title *
          </label>
          <input
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
            placeholder="e.g. Fashion Design Trainer"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Organization / Company *
          </label>
          <input
            required
            value={jobOrganization}
            onChange={(e) => setJobOrganization(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
            placeholder="Employer name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            County *
          </label>
          <select
            required
            value={jobCounty}
            onChange={(e) => setJobCounty(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          >
            <option value="">Select County</option>
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Town / Location
          </label>
          <input
            value={jobTown}
            onChange={(e) => setJobTown(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
            placeholder="e.g. Nakuru"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Physical Address
          </label>
          <input
            value={jobPhysicalAddress}
            onChange={(e) => setJobPhysicalAddress(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
            placeholder="Street, building or area"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Employer Website
          </label>
          <input
            type="url"
            value={jobEmployerWebsite}
            onChange={(e) => setJobEmployerWebsite(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
            placeholder="https://example.com"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Full Job Description *
        </label>
        <textarea
          required
          rows={6}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="Describe the job opportunity..."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Key Responsibilities
        </label>
        <textarea
          rows={4}
          value={jobResponsibilities}
          onChange={(e) => setJobResponsibilities(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="List the main responsibilities..."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Required Qualifications and Skills
        </label>
        <textarea
          rows={4}
          value={jobQualifications}
          onChange={(e) => setJobQualifications(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          placeholder="List the qualifications and skills..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Employment Type *
          </label>
          <select
            required
            value={jobEmploymentType}
            onChange={(e) => setJobEmploymentType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          >
            <option>Permanent</option>
            <option>Contract</option>
            <option>Temporary</option>
            <option>Internship</option>
            <option>Apprenticeship</option>
            <option>Part-time</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Number of Vacancies
          </label>
          <input
            type="number"
            min="1"
            value={jobVacancies}
            onChange={(e) => setJobVacancies(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Application Method *
          </label>
          <select
            required
            value={jobApplicationMethod}
            onChange={(e) => setJobApplicationMethod(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          >
            <option value="Online">Online</option>
            <option value="Email">Email</option>
            <option value="Physical">Physical Application</option>
          </select>
        </div>

        {jobApplicationMethod === "Online" && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Application Link *
            </label>
            <input
              type="url"
              required
              value={jobApplicationUrl}
              onChange={(e) => setJobApplicationUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
              placeholder="https://example.com/apply"
            />
          </div>
        )}

        {jobApplicationMethod === "Email" && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Application Email *
            </label>
            <input
              type="email"
              required
              value={jobApplicationEmail}
              onChange={(e) => setJobApplicationEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
              placeholder="careers@example.com"
            />
          </div>
        )}

        {jobApplicationMethod === "Physical" && (
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Physical Application Instructions *
            </label>
            <textarea
              required
              rows={3}
              value={jobApplicationInstructions}
              onChange={(e) => setJobApplicationInstructions(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
              placeholder="Explain where and how applicants should submit their applications."
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Application Deadline *
          </label>
          <input
            required
            type="date"
            value={jobApplicationDeadline}
            onChange={(e) => setJobApplicationDeadline(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 border-t border-slate-200 pt-4">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={jobFeatured}
            onChange={(e) => setJobFeatured(e.target.checked)}
          />
          Feature this opportunity
        </label>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Publication Status
        </label>
        <select
          value={jobStatus}
          onChange={(e) => setJobStatus(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
        >
          <option value="draft">Save as Draft</option>
          <option value="published">Publish Immediately</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : editingJob
              ? "Update Job Opportunity"
              : "Save Job Opportunity"}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowJobForm(false);
            setEditingJob(null);
          }}
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
        >
          Cancel
        </button>
      </div>
    </form>
  ) : jobs.length === 0 ? (
    <div className="rounded-lg bg-slate-50 p-10 text-center">
      <p className="font-semibold text-slate-700">
        No job opportunities have been added yet.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Use Add Job Opportunity to create your first listing.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {jobs.map((job) => (
        <div
          key={job.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
        >
          <div>
            <p className="font-semibold text-blue-950">{job.job_title}</p>
            <p className="mt-1 text-sm text-slate-600">
              {job.organization} · {job.county} · {job.employment_type}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Deadline: {new Date(job.application_deadline + "T00:00:00").toLocaleDateString()}
              {" · "}
              Added: {new Date(job.created_at).toLocaleDateString()}
              {" · "}
              Status: {job.status}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => openEditJobForm(job)}
              className="rounded bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"
            >
              Edit
            </button>

            {job.status !== "published" && (
              <button
                onClick={() => changeJobStatus(job, "published")}
                className="rounded bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800"
              >
                Publish
              </button>
            )}

            {job.status === "published" && (
              <button
                onClick={() => changeJobStatus(job, "draft")}
                className="rounded bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
              >
                Unpublish
              </button>
            )}

            {job.status !== "archived" && (
              <button
                onClick={() => changeJobStatus(job, "archived")}
                className="rounded bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Archive
              </button>
            )}

            {job.status === "archived" && (
              <button
                onClick={() => changeJobStatus(job, "draft")}
                className="rounded bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
              >
                Restore
              </button>
            )}

            <button
              onClick={() => deleteJob(job)}
              className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
) : activeSection === "institution" ? (
            showInstitutionForm ? (
              <form
                onSubmit={handleInstitutionSubmit}
                className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-lg font-bold text-blue-950">
                    {editingInstitution ? "Edit Institution" : "Add New Institution"}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowInstitutionForm(false)}
                    className="text-sm font-medium text-slate-500 hover:text-red-600"
                  >
                    ✕ Close
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Institution Name *
                    </label>
                    <input
                      required
                      value={institutionForm.institution_name}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          institution_name: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="e.g. Heroes Technical and Vocational College"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Institution Type *
                    </label>
                    <select
                      required
                      value={institutionForm.institution_type}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          institution_type: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                    >
                      <option value="Public">Public</option>
                      <option value="Private">Private</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      County *
                    </label>
                    <select
                      required
                      value={institutionForm.county}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          county: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                    >
                      <option value="">Select County</option>
                      {counties.map((county) => (
                        <option key={county} value={county}>
                          {county}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Town / Location
                    </label>
                    <input
                      value={institutionForm.town_location}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          town_location: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="e.g. Nakuru"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Physical Address
                    </label>
                    <input
                      value={institutionForm.physical_address}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          physical_address: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="Street, road or area"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      value={institutionForm.phone}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="e.g. 07XXXXXXXX"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={institutionForm.email}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          email: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="info@example.ac.ke"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Official Website
                    </label>
                    <input
                      type="url"
                      value={institutionForm.website_url}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          website_url: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                      placeholder="https://www.example.ac.ke"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Institution Logo
                    </label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        setLogoFile(e.target.files?.[0] || null)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG or WEBP. Maximum size: 2 MB.
                      {editingInstitution?.logo_path && !logoFile
                        ? " Leave empty to keep the current logo."
                        : ""}
                    </p>

                    {editingInstitution?.logo_path && !logoFile && (
                      <img
                        src={editingInstitution.logo_path}
                        alt="Current institution logo"
                        className="mt-3 h-20 w-20 rounded-lg border bg-white object-contain p-2"
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 border-t border-slate-200 pt-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={institutionForm.is_verified}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          is_verified: e.target.checked,
                        })
                      }
                    />
                    Verified institution
                  </label>

                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={institutionForm.is_active}
                      onChange={(e) =>
                        setInstitutionForm({
                          ...institutionForm,
                          is_active: e.target.checked,
                        })
                      }
                    />
                    Active on public directory
                  </label>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingInstitution
                        ? "Save Changes"
                        : "Add Institution"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowInstitutionForm(false)}
                    className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : institutions.length === 0 ? (
              <div className="rounded-lg bg-slate-50 p-10 text-center">
                <p className="font-semibold text-slate-700">
                  No institutions have been added yet.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Use Add Institution to create your first directory entry.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-3">Institution</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">County</th>
                      <th className="p-3">Verification</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {institutions.map((institution) => (
                      <tr key={institution.id} className="border-t">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {institution.logo_path ? (
                              <img
                                src={institution.logo_path}
                                alt=""
                                className="h-10 w-10 rounded border bg-white object-contain p-1"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-lg">
                                🏫
                              </div>
                            )}
                            <span className="font-semibold text-slate-800">
                              {institution.institution_name}
                            </span>
                          </div>
                        </td>
                        <td className="p-3">{institution.institution_type}</td>
                        <td className="p-3">{institution.county}</td>
                        <td className="p-3">
                          <span
                            className={
                              institution.is_verified
                                ? "font-semibold text-green-700"
                                : "font-semibold text-orange-600"
                            }
                          >
                            {institution.is_verified ? "Verified" : "Not verified"}
                          </span>
                        </td>
                        <td className="p-3">
                          {institution.is_active ? "Active" : "Inactive"}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => openEditInstitutionForm(institution)}
                              className="rounded bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                toggleInstitution(institution, "is_verified")
                              }
                              className="rounded bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
                            >
                              {institution.is_verified ? "Unverify" : "Verify"}
                            </button>
                            <button
                              onClick={() =>
                                toggleInstitution(institution, "is_active")
                              }
                              className="rounded bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                            >
                              {institution.is_active ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              onClick={() => deleteInstitution(institution)}
                              className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : activeSection === "advertisement" ? (
            ads.length === 0 ? (
              <p className="py-10 text-center text-slate-500">
                No advertisements have been added yet.
              </p>
            ) : (
              <div className="space-y-3">
                {ads.map((ad) => (
                  <div key={ad.id} className="rounded-lg border p-4">
                    <p className="font-semibold text-blue-950">{ad.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {ad.placement.replace("_", " ")} ·{" "}
                      {ad.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>
                ))}
              </div>
            )
          ) : visibleContent.length === 0 ? (
            <div className="rounded-lg bg-slate-50 p-10 text-center">
              <p className="font-semibold text-slate-700">
                No {selectedSection?.title.toLowerCase()} have been added yet.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Your published and draft content will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleContent.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div>
                    <p className="font-semibold text-blue-950">{item.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.status} ·{" "}
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

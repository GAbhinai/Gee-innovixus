"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { loadCatalog } from "@/lib/load-catalog";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Star,
  Eye,
  Download,
  ExternalLink,
  Calendar,
  Tag,
  ArrowRight,
  MessageCircle,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Head from "next/head";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function ProjectsPageContent() {
  const searchParams = useSearchParams();
  return <Catalog key={searchParams.toString()} searchParams={searchParams} />;
}

function Catalog({ searchParams }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get("category") || "all"
  );
  const [selectedDomain, setSelectedDomain] = useState(
    () => searchParams.get("domain") || "all"
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState(
    () => searchParams.get("difficulty") || "all"
  );
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");


  const categories = [
    "AI/ML",
    "Blockchain",
    "Web Development",
    "Mobile Development",
    "IoT",
    "Data Science",
    "Cybersecurity",
    "Cloud Computing",
    "Other",
  ];

  const domains = [
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Computer Vision",
    "NLP",
    "Blockchain",
    "Web3",
    "Frontend",
    "Backend",
    "Full Stack",
    "Mobile",
    "IoT",
    "Data Analytics",
    "Cybersecurity",
    "Cloud",
    "DevOps",
  ];

  const difficulties = ["beginner", "intermediate", "advanced"];

  const sortOptions = [
    { value: "createdAt-desc", label: "Newest First" },
    { value: "title-asc", label: "Title A-Z" },
    { value: "pricing.basePrice-asc", label: "Price Low to High" },
    { value: "views-desc", label: "Most Popular" },
    { value: "rating.average-desc", label: "Highest Rated" },
  ];

  useEffect(() => {
    const controller = new AbortController();
    loadCatalog("projects", controller.signal)
      .then(setProjects)
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          setError("Projects could not be loaded. Please try again later.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = searchTerm.toLowerCase();
    const filtered = projects.filter((project) => {
      const matchesSearch =
        !query ||
        (project.title || "").toLowerCase().includes(query) ||
        (project.shortDescription || "").toLowerCase().includes(query) ||
        (project.technologies || []).some((tech) =>
          tech.toLowerCase().includes(query)
        );

      const matchesCategory =
        selectedCategory === "all" || project.category === selectedCategory;
      const matchesDomain =
        selectedDomain === "all" || (project.domain || []).includes(selectedDomain);
      const matchesDifficulty =
        selectedDifficulty === "all" || project.difficulty === selectedDifficulty;

      return (
        matchesSearch && matchesCategory && matchesDomain && matchesDifficulty
      );
    });

    const direction = sortOrder === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "title":
          return (a.title || "").localeCompare(b.title || "") * direction;
        case "pricing.basePrice": {
          const priceA = a.pricing?.isOnSale
            ? (a.pricing?.discountedPrice ?? a.pricing?.basePrice ?? 0)
            : (a.pricing?.basePrice ?? 0);
          const priceB = b.pricing?.isOnSale
            ? (b.pricing?.discountedPrice ?? b.pricing?.basePrice ?? 0)
            : (b.pricing?.basePrice ?? 0);
          return (priceA - priceB) * direction;
        }
        case "views":
          return ((a.views || 0) - (b.views || 0)) * direction;
        case "rating.average":
          return ((a.rating?.average || 0) - (b.rating?.average || 0)) * direction;
        case "createdAt":
        default:
          return (
            (new Date(a.createdAt || 0).getTime() -
              new Date(b.createdAt || 0).getTime()) *
            direction
          );
      }
    });
  }, [projects, searchTerm, selectedCategory, selectedDomain, selectedDifficulty, sortBy, sortOrder]);

  const formatDomains = (domains) => {
    if (!domains || domains.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-1">
        {domains.slice(0, 2).map((domain) => (
          <Badge key={domain} variant="secondary" className="text-xs">
            {domain}
          </Badge>
        ))}
        {domains.length > 2 && (
          <Badge variant="secondary" className="text-xs">
            +{domains.length - 2} more
          </Badge>
        )}
      </div>
    );
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Create custom project inquiry message
  const createCustomProjectMessage = () => {
    const searchQuery = searchTerm ? ` for "${searchTerm}"` : "";
    const categoryQuery =
      selectedCategory !== "all" ? ` in ${selectedCategory}` : "";
    const domainQuery =
      selectedDomain !== "all" ? ` (${selectedDomain} domain)` : "";
    const difficultyQuery =
      selectedDifficulty !== "all" ? ` (${selectedDifficulty} level)` : "";

    return `Hi! I'm looking for a custom project${searchQuery}${categoryQuery}${domainQuery}${difficultyQuery}. Could you please help me with this? I'd like to discuss the requirements and pricing.`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Engineering Projects | GEE INNOVIXUS</title>
        <meta
          name="description"
          content="Browse AI/ML, Blockchain, Web, IoT and more engineering projects with source, docs and guidance from GEE INNOVIXUS."
        />
        <link
          rel="canonical"
          href={(process.env.APP_URL || "http://localhost:3000") + "/projects"}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: process.env.APP_URL || "http://localhost:3000",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Projects",
                  item:
                    (process.env.APP_URL || "http://localhost:3000") +
                    "/projects",
                },
              ],
            }),
          }}
        />
      </Head>
      <Navigation />

      {/* Hero Section */}
      <section className="catalog-hero">
        <div className="frame">
          <div className="kicker">Gee Innovixus</div>
          <h1>Engineering projects</h1>
          <p>Search by technology, compare difficulty levels and find a project that fits your timeline.</p>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  aria-label="Search projects" placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="lg:w-48">
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Domain Filter */}
            <div className="lg:w-48">
              <Select value={selectedDomain} onValueChange={setSelectedDomain}>
                <SelectTrigger>
                  <SelectValue placeholder="All Domains" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains</SelectItem>
                  {domains.map((domain) => (
                    <SelectItem key={domain} value={domain}>
                      {domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Filter */}
            <div className="lg:w-48">
              <Select
                value={selectedDifficulty}
                onValueChange={setSelectedDifficulty}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {difficulties.map((difficulty) => (
                    <SelectItem key={difficulty} value={difficulty}>
                      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort */}
            <div className="lg:w-48">
              <Select
                value={`${sortBy}-${sortOrder}`}
                onValueChange={(value) => {
                  const [field, order] = value.split("-");
                  setSortBy(field);
                  setSortOrder(order);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-4 sm:gap-6 lg:gap-8">
              {[...Array(6)].map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse"
                >
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="flex space-x-2 mb-4">
                      <div className="h-6 w-16 bg-gray-200 rounded"></div>
                      <div className="h-6 w-20 bg-gray-200 rounded"></div>
                    </div>
                    <div className="h-10 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p role="alert" className="py-16 text-center text-red-700">
              {error}
            </p>
          ) : (
            <>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900">
                  {filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"} found
                </h2>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Search className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No projects found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    We couldn&apos;t find any projects matching your criteria.
                    Don&apos;t worry - we can create a custom project for you!
                  </p>

                  {/* Custom Project Request Section */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8 max-w-md mx-auto">
                    <div className="flex items-center justify-center mb-4">
                      <Lightbulb className="h-8 w-8 text-yellow-500 mr-2" />
                      <h4 className="text-lg font-semibold text-gray-900">
                        Can&apos;t find what you&apos;re looking for?
                      </h4>
                    </div>
                    <p className="text-gray-600 mb-6">
                      We specialize in creating custom projects tailored to your
                      specific needs. Contact us and we&apos;ll help you build
                      exactly what you need!
                    </p>
                    <WhatsAppButton
                      customMessage={createCustomProjectMessage()}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      Discuss your project on WhatsApp
                    </WhatsAppButton>
                    <p className="text-xs text-gray-500 mt-3">
                      We&apos;ll discuss your requirements and provide a custom
                      quote
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 auto-rows-fr gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
                  {filteredProjects.map((project, index) => (
                    <motion.div
                      key={project._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: (index % 3) * 0.04 }}
                      className="h-full"
                    >
                      <article className="project-tile flex h-full flex-col">
                        <div className={"project-art shrink-0 form-" + (index % 3)}>
                          {project.pricing?.isOnSale && (
                            <div className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                              Sale
                            </div>
                          )}
                          <div className="absolute top-4 right-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(
                                project.difficulty
                              )}`}
                            >
                              {project.difficulty}
                            </span>
                          </div>
                        </div>

                        {/* Project Content */}
                        <div className="flex flex-1 flex-col gap-4">
                          <div className="flex min-h-[28px] items-center justify-between gap-2">
                            <Badge variant="secondary" className="max-w-full truncate">
                              {project.category}
                            </Badge>
                            <div className="flex shrink-0 items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="ml-1 text-sm text-gray-600">
                                {project.rating?.average ?? 0} ({project.rating?.count ?? 0})
                              </span>
                            </div>
                          </div>

                          <h3 className="line-clamp-2 min-h-[3.5rem] break-words text-lg leading-7 font-semibold text-gray-900">
                            {project.title}
                          </h3>

                          <p className="line-clamp-2 min-h-[2.5rem] break-words text-sm leading-5 text-gray-600">
                            {project.shortDescription}
                          </p>

                          {/* Technologies */}
                          <div className="flex min-h-[52px] flex-wrap content-start gap-1">
                            {(project.technologies || []).slice(0, 3).map((tech) => (
                              <Badge
                                key={tech}
                                variant="outline"
                                className="max-w-full whitespace-normal break-words text-xs"
                              >
                                {tech}
                              </Badge>
                            ))}
                            {(project.technologies || []).length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{project.technologies.length - 3} more
                              </Badge>
                            )}
                          </div>

                          {/* Stats */}
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center">
                              <Eye className="h-4 w-4 mr-1" />
                              {project.views} views
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {project.estimatedTime}
                            </div>
                          </div>

                          {/* Domains */}
                          <div className="min-h-[56px]">
                            <div className="text-xs text-gray-500 mb-1">
                              Domains:
                            </div>
                            {formatDomains(project.domain)}
                          </div>

                          {/* Quick Actions & CTA pinned to bottom */}
                          <div className="mt-auto space-y-3 pt-2">
                            <div className="flex items-center justify-between">
                              <div className="flex space-x-2">
                                {project.demoUrl && (
                                  <a
                                    href={project.demoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                                    title="View Demo"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                )}
                                {project.downloadUrl && (
                                  <a
                                    href={project.downloadUrl}
                                    className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                                    title="Download"
                                  >
                                    <Download className="h-4 w-4" />
                                  </a>
                                )}
                              </div>
                              <WhatsAppButton
                                project={project}
                                type="purchase"
                                variant="outline"
                                buttonProps={{ size: "sm" }}
                                className="text-green-600 border-green-600 hover:bg-green-50"
                              >
                                Chat
                              </WhatsAppButton>
                            </div>

                            <Link
                              href={`/projects/${project._id}`}
                              className="studio-button"
                            >
                              View Details
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Custom Project Request Banner */}
      <section className="py-6 bg-gradient-to-r from-green-50 to-blue-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              <Lightbulb className="h-6 w-6 text-yellow-500 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Need a Custom Project?
                </h3>
                <p className="text-sm text-gray-600">
                  Tell us your goals, timeline and preferred technologies.
                </p>
              </div>
            </div>
            <WhatsAppButton
              customMessage={createCustomProjectMessage()}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Discuss your project
            </WhatsAppButton>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <ProjectsPageContent />
    </Suspense>
  );
}

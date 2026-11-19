import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import * as z from 'zod'

import { SEO } from '@/components/common/SEO'
import { ShareButtons } from '@/components/common/ShareButtons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  RESOURCE_CATEGORIES,
  VISITOR_TYPES,
  resources,
  type Resource,
  type ResourceCategory,
} from '@/data/resources'
import { cn } from '@/lib/utils'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

const requestFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be less than 80 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  company: z.string().trim().max(100, 'Company must be less than 100 characters'),
  role: z.string().trim().max(100, 'Role must be less than 100 characters'),
  visitorType: z.enum(VISITOR_TYPES, { error: 'Please select one option' }),
  contactConsent: z.boolean(),
  website: z.string().optional(),
})

type RequestFormData = z.infer<typeof requestFormSchema>

const fieldClassName = 'font-body border-hyve-content focus:border-hyve-accent'
const errorClassName = 'border-red-500 focus:border-red-500'

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
  message ? (
    <p id={id} className="text-sm text-red-500 flex items-center gap-1 mt-1">
      <AlertCircle className="h-3 w-3" />
      {message}
    </p>
  ) : null

const RequestDialog: React.FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
  resource: Resource | null
}> = ({ open, onOpenChange, resource }) => {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestFormSchema),
    mode: 'onBlur',
    defaultValues: { name: '', email: '', company: '', role: '', contactConsent: false },
  })

  const isConfidential = resource?.access === 'confidential'

  const handleOpenChange = (value: boolean) => {
    onOpenChange(value)
    if (!value) {
      reset()
      setSentTo(null)
    }
  }

  const onSubmit = async (data: RequestFormData) => {
    if (!resource) return

    try {
      const response = await fetch('/api/resource-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, resourceId: resource.id }),
      })
      const result: { delivery?: 'download' | 'email'; url?: string } = await response
        .json()
        .catch(() => ({}))

      if (!response.ok) {
        throw new Error('Server error')
      }

      if (result.delivery === 'download' && result.url) {
        const link = document.createElement('a')
        link.href = result.url
        link.download = ''
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        toast.success('Download starting...', {
          description: 'Your document download should begin shortly.',
          duration: 5000,
        })
        handleOpenChange(false)
        return
      }

      setSentTo(data.email)
    } catch {
      toast.error('Failed to process request', {
        description: 'Please try again or email us at info@hyvedynamics.com',
        duration: 5000,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto bg-hyve-background"
        aria-describedby="request-form-description"
      >
        {sentTo ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-body font-light text-hyve-header flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-hyve-interactive" />
                Check your inbox
              </DialogTitle>
              <DialogDescription
                id="request-form-description"
                className="text-hyve-text/70 font-body"
              >
                We&apos;ve sent a personal download link for <strong>{resource?.title}</strong> to{' '}
                <strong>{sentTo}</strong>. The link expires in 7 days. If it doesn&apos;t arrive
                within a few minutes, please check your spam folder.
              </DialogDescription>
            </DialogHeader>
            <Button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="mt-4 bg-hyve-text hover:bg-hyve-text-dark text-white font-body"
            >
              Done
            </Button>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-body font-light text-hyve-header">
                {isConfidential ? 'Request Document' : 'Download Document'}
              </DialogTitle>
              <DialogDescription
                id="request-form-description"
                className="text-hyve-text/70 font-body"
              >
                {resource && (
                  <>
                    <strong>{resource.title}</strong>
                    <br />
                    <br />
                    {isConfidential
                      ? 'This document is confidential. Enter your details and we will email you a personal download link.'
                      : 'Please enter your details to download this document.'}
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="rq-name" className="text-sm font-body font-medium text-hyve-text">
                  Name
                </Label>
                <Input
                  id="rq-name"
                  autoComplete="name"
                  {...register('name')}
                  placeholder="Your name"
                  className={cn(fieldClassName, errors.name && errorClassName)}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'rq-name-error' : undefined}
                />
                <FieldError id="rq-name-error" message={errors.name?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rq-email" className="text-sm font-body font-medium text-hyve-text">
                  Email
                </Label>
                <Input
                  id="rq-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  placeholder="your@email.com"
                  className={cn(fieldClassName, errors.email && errorClassName)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'rq-email-error' : undefined}
                />
                <FieldError id="rq-email-error" message={errors.email?.message} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="rq-company"
                    className="text-sm font-body font-medium text-hyve-text"
                  >
                    Company <span className="text-hyve-text/50 font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="rq-company"
                    autoComplete="organization"
                    {...register('company')}
                    placeholder="Organisation"
                    className={cn(fieldClassName, errors.company && errorClassName)}
                    aria-invalid={!!errors.company}
                    aria-describedby={errors.company ? 'rq-company-error' : undefined}
                  />
                  <FieldError id="rq-company-error" message={errors.company?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rq-role" className="text-sm font-body font-medium text-hyve-text">
                    Role <span className="text-hyve-text/50 font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="rq-role"
                    autoComplete="organization-title"
                    {...register('role')}
                    placeholder="Job title"
                    className={cn(fieldClassName, errors.role && errorClassName)}
                    aria-invalid={!!errors.role}
                    aria-describedby={errors.role ? 'rq-role-error' : undefined}
                  />
                  <FieldError id="rq-role-error" message={errors.role?.message} />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="rq-visitor-type"
                  className="text-sm font-body font-medium text-hyve-text"
                >
                  I am a...
                </Label>
                <select
                  id="rq-visitor-type"
                  {...register('visitorType')}
                  defaultValue=""
                  className={cn(
                    'flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm',
                    fieldClassName,
                    errors.visitorType && errorClassName
                  )}
                  aria-invalid={!!errors.visitorType}
                  aria-describedby={errors.visitorType ? 'rq-visitor-type-error' : undefined}
                >
                  <option value="" disabled>
                    Select one
                  </option>
                  {VISITOR_TYPES.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <FieldError id="rq-visitor-type-error" message={errors.visitorType?.message} />
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="rq-website">Website</label>
                <input id="rq-website" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <div className="flex items-start gap-3">
                <input
                  id="rq-consent"
                  type="checkbox"
                  {...register('contactConsent')}
                  className="mt-1 h-4 w-4 rounded border-hyve-content accent-hyve-interactive"
                />
                <Label
                  htmlFor="rq-consent"
                  className="text-sm font-body font-normal text-hyve-text/80 leading-relaxed"
                >
                  I&apos;m happy for Hyve Dynamics to contact me about this document and related
                  updates.
                </Label>
              </div>

              <p className="text-xs text-hyve-text/60 font-body leading-relaxed">
                We use your details to provide this document and to record who has accessed it. We
                will not share your information with third parties.
              </p>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  className="flex-1 font-body border-hyve-content text-hyve-text hover:bg-hyve-content"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-hyve-text hover:bg-hyve-text-dark text-white font-body"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </span>
                  ) : isConfidential ? (
                    <span className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email Me a Copy
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      Download PDF
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

const ResourceCard: React.FC<{
  resource: Resource
  onRequest: (resource: Resource) => void
}> = ({ resource, onRequest }) => {
  const formattedDate = new Date(resource.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  })
  const isConfidential = resource.access === 'confidential'

  return (
    <motion.div
      variants={itemVariants}
      className={cn('group', resource.featured && 'lg:col-span-2')}
    >
      <Card className="h-full bg-white/80 backdrop-blur-sm border border-hyve-content hover:border-hyve-accent transition-all duration-300 hover:shadow-hyve-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between mb-3">
            <Badge
              variant="secondary"
              className="bg-hyve-accent/20 text-hyve-text hover:bg-hyve-accent/30"
            >
              {resource.category}
            </Badge>
            <div className="flex items-center gap-2">
              {isConfidential && (
                <Badge variant="outline" className="border-hyve-text/30 text-hyve-text gap-1">
                  <Lock className="h-3 w-3" />
                  Confidential
                </Badge>
              )}
              {resource.featured && (
                <Badge className="bg-hyve-interactive text-white">Featured</Badge>
              )}
            </div>
          </div>
          <CardTitle className="text-xl md:text-2xl font-heading font-semibold text-hyve-header group-hover:text-hyve-interactive transition-colors">
            {resource.title}
          </CardTitle>
          <div className="flex items-center gap-4 text-sm text-hyve-text/70 mt-2">
            <div className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              PDF &middot; {resource.fileSize}
            </div>
            <span>{formattedDate}</span>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <CardDescription className="text-hyve-text/80 leading-relaxed mb-6 font-body">
            {resource.description}
          </CardDescription>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="flex-1 border-hyve-accent text-hyve-text hover:bg-hyve-interactive hover:text-white transition-all duration-200 group-hover:border-hyve-interactive group-hover:text-hyve-interactive"
              onClick={() => onRequest(resource)}
            >
              {isConfidential ? (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Email Me a Copy
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </>
              )}
            </Button>
            <ShareButtons
              url="/insights/resources"
              title={resource.title}
              description={resource.description}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

type CategoryFilter = 'All' | ResourceCategory

const availableCategories = RESOURCE_CATEGORIES.filter(category =>
  resources.some(resource => resource.category === category)
)

export const ResourcesPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleRequest = (resource: Resource) => {
    setSelectedResource(resource)
    setDialogOpen(true)
  }

  const visibleResources =
    activeCategory === 'All'
      ? resources
      : resources.filter(resource => resource.category === activeCategory)

  return (
    <>
      <SEO
        title="Resources"
        description="Download white papers, investor materials and technical documents from Hyve Dynamics covering the Haptic Matrix platform and its applications across aerospace, automotive, digital twinning and robotics."
        keywords="Hyve Dynamics resources, white papers, investor materials, pitch deck, sensor technology, Haptic Matrix, aerodynamic sensing, digital twins"
      />

      <div className="min-h-screen bg-hyve-background">
        {/* Header Section */}
        <section className="relative py-16 lg:py-20 pointer-events-auto">
          <div className="hyve-container">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-hyve-text hover:text-hyve-interactive transition-colors font-body"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              <motion.div variants={itemVariants} className="mb-6">
                <Badge variant="secondary" className="px-4 py-1 text-sm font-medium">
                  TECHNICAL &amp; INVESTOR RESOURCES
                </Badge>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-hyve-header mb-4 font-heading"
              >
                Resources
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-xl md:text-2xl text-hyve-text font-light mb-6 max-w-3xl mx-auto"
              >
                White Papers, Investor Materials &amp; Technical Documents
              </motion.p>

              <motion.p
                variants={itemVariants}
                className="text-base md:text-lg text-hyve-text/80 leading-relaxed max-w-4xl mx-auto"
              >
                Explore our documents covering the architecture, applications and commercial
                potential of real-time sensing technology across industries.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Resources Grid */}
        <section className="relative py-16 lg:py-20 pointer-events-auto">
          <div className="hyve-container">
            {availableCategories.length > 1 && (
              <div
                className="flex flex-wrap justify-center gap-2 mb-10"
                role="group"
                aria-label="Filter resources by category"
              >
                {(['All', ...availableCategories] as CategoryFilter[]).map(category => (
                  <Button
                    key={category}
                    size="sm"
                    variant="outline"
                    aria-pressed={activeCategory === category}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      'rounded-full font-body border-hyve-content',
                      activeCategory === category
                        ? 'bg-hyve-text text-white hover:bg-hyve-text-dark hover:text-white'
                        : 'text-hyve-text hover:bg-hyve-content'
                    )}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            )}

            <motion.div
              key={activeCategory}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3"
            >
              {visibleResources.map(resource => (
                <ResourceCard key={resource.id} resource={resource} onRequest={handleRequest} />
              ))}
            </motion.div>
          </div>
        </section>
      </div>

      <RequestDialog open={dialogOpen} onOpenChange={setDialogOpen} resource={selectedResource} />
    </>
  )
}

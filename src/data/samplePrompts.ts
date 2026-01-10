// Sample prompts with realistic PII for demos

export interface SamplePrompt {
  id: string
  name: string
  description: string
  prompt: string
}

export const samplePrompts: SamplePrompt[] = [
  {
    id: 'customer-support',
    name: 'Customer Support',
    description: 'Help with account issue',
    prompt: `Hi, I'm having trouble with my account. My name is Sarah Johnson and I've been a customer since 2019. My email is sarah.johnson@gmail.com and my phone number is (555) 123-4567.

I made a payment of $1,250.00 yesterday from my account ending in 4532, but it's not showing up. I live at 742 Maple Street, San Francisco, CA 94102.

Can you help me figure out what went wrong?`,
  },
  {
    id: 'job-application',
    name: 'Job Application',
    description: 'Resume review request',
    prompt: `I'd like you to review my resume summary:

John Chen
Senior Software Engineer
john.chen@outlook.com | (415) 555-8901
123 Oak Avenue, Apt 4B, Seattle, WA 98101

I worked at Microsoft Corporation from 2018-2022 and then moved to Stripe Inc. where I currently lead a team of 5 engineers. My manager is David Williams who can be reached at d.williams@stripe.com.

What improvements would you suggest?`,
  },
  {
    id: 'medical-inquiry',
    name: 'Medical Question',
    description: 'Health-related query',
    prompt: `I have a question about my recent lab results. My name is Maria Garcia, date of birth 03/15/1985. My doctor, Dr. Robert Thompson at Valley Medical Center, ordered some tests.

My patient ID is PMC-789456 and the results were sent to maria.g@yahoo.com. The bill of $342.50 was charged to my HSA account.

Can you explain what elevated cholesterol levels might mean?`,
  },
  {
    id: 'financial-advice',
    name: 'Financial Planning',
    description: 'Investment question',
    prompt: `I'm looking for advice on my retirement savings. I'm James Wilson, 45 years old, currently working at Acme Technologies as a Director.

My annual salary is $185,000 and I currently have about $450,000 in my 401k with Fidelity Investments. My wife Emily Wilson and I want to retire by 2040.

Our financial advisor, Michael Brown at First National Bank (michael.brown@fnb.com), suggested we increase contributions. We live at 567 Pine Road, Austin, TX 78701.

What strategy would you recommend?`,
  },
  {
    id: 'legal-question',
    name: 'Legal Inquiry',
    description: 'Contract review',
    prompt: `I need help understanding a contract I received from Titan Industries LLC.

I'm Alex Thompson, and I was offered a consulting agreement on January 15, 2024. The contract specifies a payment of $8,500 per month, with payments to be sent to my business address at 890 Commerce Blvd, Suite 200, Denver, CO 80202.

My attorney, Jennifer Martinez at Martinez & Associates (jmartinez@martinezlaw.com, 303-555-7890), is reviewing it too, but I wanted a second opinion.

Are there any red flags I should watch for?`,
  },
]

export function getSamplePrompt(id: string): SamplePrompt | undefined {
  return samplePrompts.find(p => p.id === id)
}

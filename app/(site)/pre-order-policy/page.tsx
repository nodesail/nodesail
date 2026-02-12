"use client";

import React from 'react';

export default function PreOrderPolicyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Header */}
        <div className="mb-12 pb-6 border-b-2 border-gray-300 dark:border-gray-700">
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">
            PRE-ORDER PAYMENT POLICY
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Custom Application Development Services
          </p>
        </div>

        {/* Main Policy Content */}
        <div className="space-y-8 text-gray-800 dark:text-gray-200">

          {/* Pre-order Requirement */}
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              70% PRE-ORDER PAYMENT REQUIREMENT
            </h2>
            
            <p className="mb-4 leading-relaxed">
              All custom application orders require a <strong>70% pre-order payment</strong> of the total project budget before development begins. This payment secures your project slot and demonstrates commitment to the development process.
            </p>
            
            <div className="mb-4">
              <p className="font-semibold mb-2">Example Calculation:</p>
              <ul className="list-none ml-4 space-y-1">
                <li>Total Budget: $10,000</li>
                <li>Pre-order Payment (70%): <strong>$7,000</strong></li>
                <li>Final Payment (30%): $3,000</li>
              </ul>
            </div>
            
            <div>
              <p className="font-semibold mb-2">Payment Timeline:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>70% due before project starts</li>
                <li>30% due upon project completion</li>
              </ul>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-gray-100">
              TERMS AND CONDITIONS
            </h2>

            {/* Section 1 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">1. Payment Processing</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>The 70% pre-order payment must be received and cleared before any development work begins</li>
                <li>Payment can be made via bank transfer, credit card, or other approved payment methods</li>
                <li>All payments are processed in USD unless otherwise agreed upon in writing</li>
                <li>Payment confirmation will be sent via email within 24 hours of receipt</li>
              </ul>
            </div>

            {/* Section 2 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">2. Project Commencement</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>Development will begin within 3-5 business days after pre-order payment is confirmed</li>
                <li>A detailed project timeline and milestones will be provided after payment confirmation</li>
                <li>You will be assigned a dedicated project manager as your primary point of contact</li>
                <li>Regular progress updates will be provided according to the agreed schedule</li>
              </ul>
            </div>

            {/* Section 3 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">3. Refund Policy</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>Pre-order payments are <strong>non-refundable</strong> once development has commenced</li>
                <li>If the project is cancelled before development starts, a full refund will be issued within 14 business days</li>
                <li>Partial refunds may be considered on a case-by-case basis if development is less than 25% complete</li>
                <li>Refund requests must be submitted in writing with detailed justification</li>
              </ul>
            </div>

            {/* Section 4 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">4. Scope Changes</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>The pre-order payment covers the initially agreed project scope and requirements</li>
                <li>Any additional features or scope changes requested after project commencement may incur additional charges</li>
                <li>Scope change requests will be evaluated and quoted separately before implementation</li>
                <li>Minor adjustments within the original scope are included at no extra cost</li>
              </ul>
            </div>

            {/* Section 5 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">5. Final Payment</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>The remaining 30% payment is due upon project completion and before final delivery</li>
                <li>A comprehensive testing and review period will be provided before final payment</li>
                <li>Source code, documentation, and deployment access will be transferred after final payment</li>
                <li>A 30-day warranty period for bug fixes begins after final payment and delivery</li>
              </ul>
            </div>

            {/* Section 6 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">6. Project Delays</h3>
              <ul className="list-disc ml-6 space-y-2 leading-relaxed">
                <li>We commit to delivering your project within the agreed timeline</li>
                <li>Delays caused by client-side factors (late feedback, requirement changes) may extend the timeline</li>
                <li>If we cause significant delays (more than 30 days beyond agreed date), compensation will be discussed</li>
                <li>Force majeure events are excluded from delay compensation</li>
              </ul>
            </div>
          </div>

          {/* Important Notes */}
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              IMPORTANT NOTES
            </h2>
            
            <div className="space-y-3 leading-relaxed">
              <p>
                <strong>Security:</strong> All payment transactions are processed through secure, encrypted channels. We never store your complete payment information.
              </p>
              
              <p>
                <strong>Documentation:</strong> A formal contract will be provided after pre-order payment, outlining all project details, deliverables, and timelines.
              </p>
              
              <p>
                <strong>Communication:</strong> You will have direct access to your development team through our project management platform for real-time updates.
              </p>
              
              <p>
                <strong>Quality Assurance:</strong> All projects undergo rigorous testing and quality checks before delivery to ensure they meet our high standards.
              </p>
            </div>
          </div>

          {/* Client Rights */}
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              YOUR RIGHTS AS A CLIENT
            </h2>
            
            <div className="space-y-3 leading-relaxed">
              <p>
                <strong>Transparency:</strong> Full visibility into project progress, code repositories, and development activities.
              </p>
              
              <p>
                <strong>Feedback:</strong> Provide feedback at any stage and request revisions within the agreed scope.
              </p>
              
              <p>
                <strong>Ownership:</strong> Complete ownership of source code and intellectual property after final payment.
              </p>
              
              <p>
                <strong>Support:</strong> 30-day post-delivery support for bug fixes and technical assistance.
              </p>
            </div>
          </div>

          {/* Agreement Section */}
          <div className="mb-10 p-6 bg-gray-100 dark:bg-gray-800 border-l-4 border-gray-400 dark:border-gray-600">
            <h3 className="text-lg font-semibold mb-3">Agreement Acknowledgment</h3>
            <p className="leading-relaxed">
              By placing a custom application order and submitting the 70% pre-order payment, you acknowledge that you have read, understood, and agree to be bound by all terms and conditions outlined in this Pre-order Payment Policy. This policy forms an integral part of our service agreement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

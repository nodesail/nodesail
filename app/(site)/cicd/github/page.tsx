export default function GitHubPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--bg-color))]">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <h1 className="text-4xl font-bold mb-4 dark:text-white text-gray-900">
          GitHub
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
          Git source control with version tracking and collaboration
        </p>

        {/* Content */}
        <div className="prose dark:prose-invert max-w-none space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p>
              GitHub is the world's leading platform for version control and collaboration, hosting millions of repositories worldwide. At Nodesail, GitHub serves as the foundation of our entire CI/CD pipeline, providing the source of truth for all application code, configuration files, and infrastructure definitions. Our deep integration with GitHub enables seamless automated deployments, making it easy for developers to ship code from commit to production.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">How Nodesail Uses GitHub</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Source Control Management</h3>
            <p>
              GitHub acts as the central repository for all your application code, configuration files, Kubernetes manifests, Helm charts, and infrastructure-as-code definitions. Every change is tracked with full version history, allowing you to see who made what changes and when. This provides complete traceability and accountability for all modifications to your codebase. You can easily compare different versions, understand the evolution of your application, and maintain a complete audit trail of all development activities.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Webhook Integration</h3>
            <p>
              When you push code changes to your GitHub repository, webhooks automatically notify Nodesail's deployment system in real-time. This triggers our automated build pipeline, which pulls the latest code, runs tests, builds Docker images, and deploys to your target environment. The entire process happens automatically without any manual intervention, reducing deployment time from hours to minutes. You can configure webhooks for specific branches, tags, or pull requests, giving you fine-grained control over when deployments are triggered.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Branch-Based Deployments</h3>
            <p>
              Nodesail supports sophisticated branch-based deployment strategies that align with modern development workflows. You can configure different branches to deploy to different environments - for example, the 'develop' branch automatically deploys to your development environment, 'staging' branch to staging, and 'main' or 'master' branch to production. This allows your team to test changes in isolated environments before promoting them to production. You can also create feature branches that deploy to temporary preview environments, enabling stakeholders to review changes before they're merged.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Collaboration & Code Review</h3>
            <p>
              GitHub's pull request workflow integrates seamlessly with Nodesail's deployment pipeline. Team members can submit pull requests for code review, and automated checks can run tests and security scans before code is merged. This ensures code quality and catches potential issues early in the development process. Reviewers can comment on specific lines of code, suggest changes, and approve or request modifications. Once a pull request is approved and merged, Nodesail automatically deploys the changes to the appropriate environment, maintaining a smooth workflow from development to production.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Version History & Rollbacks</h3>
            <p>
              Every commit in your GitHub repository represents a deployable version of your application. If a deployment causes issues in production, you can quickly rollback to any previous commit with a single click. Nodesail maintains a complete history of all deployments, linked to their corresponding Git commits, making it easy to identify which changes caused problems and revert to a known good state. This provides a safety net for deployments and significantly reduces the risk of prolonged outages. You can also compare different versions to understand exactly what changed between deployments.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Security & Access Control</h3>
            <p>
              Nodesail integrates with GitHub's robust security features, including branch protection rules, required status checks, and signed commits. You can enforce policies such as requiring pull request reviews before merging, preventing direct pushes to protected branches, and requiring all tests to pass before deployment. GitHub's fine-grained access control allows you to manage who can read, write, or administer repositories, ensuring that only authorized team members can make changes to critical code. Integration with GitHub's security scanning helps identify vulnerabilities in dependencies before they reach production.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Benefits</h2>
            <p>
              By using GitHub as the foundation of our CI/CD pipeline, Nodesail provides a familiar, industry-standard workflow that developers already know and love. The integration eliminates manual deployment steps, reduces human error, and accelerates your development velocity. Teams can focus on writing code rather than managing deployments, while maintaining full visibility and control over the entire software delivery process.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ArgoCDPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--bg-color))]">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <h1 className="text-4xl font-bold mb-4 dark:text-white text-gray-900">
          ArgoCD
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
          GitOps continuous delivery platform for automated deployments
        </p>

        {/* Content */}
        <div className="prose dark:prose-invert max-w-none space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p>
              ArgoCD is a declarative, GitOps continuous delivery tool specifically designed for Kubernetes. It follows the GitOps pattern where Git repositories serve as the single source of truth for defining the desired application state. ArgoCD continuously monitors your Git repositories and automatically synchronizes your Kubernetes clusters to match the desired state defined in Git. At Nodesail, ArgoCD is the engine that powers our automated deployment pipeline, ensuring your applications are always running the correct version with the right configuration.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">How Nodesail Uses ArgoCD</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Automated Deployments</h3>
            <p>
              ArgoCD continuously watches your Git repositories for changes to Kubernetes manifests, Helm charts, or Kustomize configurations. When it detects a change - whether it's a new application version, updated configuration, or infrastructure modification - it automatically applies those changes to your Kubernetes cluster. This eliminates the need for manual kubectl commands or deployment scripts. The entire deployment process is automated, consistent, and repeatable. If you push a change to your Git repository, ArgoCD ensures it's deployed to your cluster within seconds, maintaining perfect synchronization between your desired state in Git and the actual state in Kubernetes.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Declarative GitOps</h3>
            <p>
              With ArgoCD, everything about your application deployment is declared in Git - the application code, Docker images, Kubernetes resources, configuration values, secrets references, and infrastructure definitions. This declarative approach means you never need to remember complex deployment commands or worry about configuration drift. Git becomes the single source of truth, and every change is version controlled, reviewed, and auditable. If someone asks "what's running in production?", you can simply look at the Git repository. This approach also enables disaster recovery - if your entire cluster is lost, you can recreate it exactly by pointing ArgoCD at your Git repository.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Multi-Environment Management</h3>
            <p>
              Nodesail uses ArgoCD to manage deployments across multiple environments - development, staging, and production - from a single unified interface. Each environment can have its own Git branch or directory, with environment-specific configurations like replica counts, resource limits, and feature flags. ArgoCD's application sets feature allows you to deploy the same application to multiple clusters or namespaces with different configurations. You can promote changes through environments by merging Git branches, providing a clear and auditable promotion path. The ArgoCD dashboard gives you a real-time view of all your applications across all environments, showing their sync status, health, and any differences between Git and the cluster.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Health Monitoring</h3>
            <p>
              ArgoCD doesn't just deploy applications - it continuously monitors their health and status. It understands Kubernetes resource types and can determine if a deployment is healthy, progressing, degraded, or suspended. For example, it knows that a Deployment is healthy when all replicas are running and ready, or that a Service is properly configured with endpoints. If ArgoCD detects that the actual state in your cluster has drifted from the desired state in Git (perhaps due to manual changes or failures), it can automatically sync to restore the correct state. This self-healing capability ensures your applications stay in the desired state without manual intervention. The health status is displayed in the ArgoCD UI and can trigger alerts if applications become unhealthy.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Rollback Capabilities</h3>
            <p>
              One of ArgoCD's most powerful features is the ability to instantly rollback to any previous version. Since every deployment is tied to a Git commit, rolling back is as simple as reverting to a previous commit or clicking the rollback button in the ArgoCD UI. ArgoCD maintains a complete history of all sync operations, showing you exactly what was deployed, when, and by whom. If a new deployment causes issues, you can rollback to the last known good state in seconds, minimizing downtime and impact to users. This provides a safety net that encourages teams to deploy more frequently, knowing they can quickly recover from any issues.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Progressive Delivery</h3>
            <p>
              ArgoCD supports advanced deployment strategies like blue-green deployments and canary releases through integration with tools like Argo Rollouts. This allows you to gradually roll out new versions to a subset of users, monitor metrics, and automatically rollback if issues are detected. You can define success criteria based on metrics from Prometheus or other monitoring systems, and ArgoCD will automatically promote or rollback deployments based on those metrics. This reduces the risk of deployments and enables you to safely release changes to production with confidence.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Benefits</h2>
            <p>
              ArgoCD brings the power of GitOps to Nodesail's platform, providing automated, auditable, and reliable deployments. By treating Git as the source of truth, it eliminates configuration drift, simplifies disaster recovery, and provides complete visibility into what's running in your clusters. The declarative approach makes deployments predictable and repeatable, while the automated synchronization ensures your applications are always in the desired state. For teams managing multiple applications across multiple environments, ArgoCD provides the scalability and reliability needed for modern cloud-native deployments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

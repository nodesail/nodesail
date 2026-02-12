export default function DockerPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--bg-color))]">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <h1 className="text-4xl font-bold mb-4 dark:text-white text-gray-900">
          Docker
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
          Lightweight container packaging for application deployment
        </p>

        {/* Content */}
        <div className="prose dark:prose-invert max-w-none space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p>
              Docker revolutionized application deployment by introducing containerization - a lightweight alternative to traditional virtual machines. Containers package an application with all its dependencies, libraries, and configuration files into a single, portable unit that runs consistently across any environment. At Nodesail, Docker is the foundation of our application packaging and deployment strategy, enabling us to build, ship, and run applications reliably and efficiently across our entire infrastructure.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">How Nodesail Uses Docker</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Application Packaging</h3>
            <p>
              Docker containers encapsulate your entire application stack - the application code, runtime environment (Node.js, Python, Java, Go, PHP, etc.), system libraries, dependencies, and configuration files. This means your application runs exactly the same way on your laptop, in testing, and in production. You define your container using a Dockerfile, which is a simple text file that specifies the base image to start from, dependencies to install, files to copy into the container, and commands to run. Nodesail supports all major programming languages and frameworks, and you can customize your container to match your exact requirements. The containerization approach eliminates the classic works on my machine problem because the container includes everything needed to run the application. Whether you are running a simple web application, a complex microservices architecture, or a data processing pipeline, Docker provides a consistent packaging format that works across all scenarios.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Automated Image Builds</h3>
            <p>
              When you push code to your GitHub repository, Nodesail build system automatically creates a new Docker image from your Dockerfile. The build process is fully automated and optimized for speed using layer caching - Docker only rebuilds the layers that have changed, significantly reducing build times for incremental updates. For example, if you only change your application code but not your dependencies, Docker reuses the cached dependency layer and only rebuilds the application layer. Each build is tagged with multiple identifiers including the Git commit SHA, branch name, build number, and timestamp, providing clear traceability between code versions and deployed images. Build logs are captured and stored, making it easy to troubleshoot build failures or understand what was included in a specific image. The automated build process ensures that every code change results in a deployable container image without any manual steps. Nodesail also supports build arguments and multi-platform builds, allowing you to create images for different architectures or customize builds for different environments.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Private Registry</h3>
            <p>
              All Docker images built on Nodesail are stored in our secure, private container registry. This registry is integrated with our deployment pipeline and provides fast, reliable access to your images from anywhere in our infrastructure. Images are stored with multiple tags allowing you to reference specific versions (like v1.2.3 or commit-abc123) or always pull the latest from a branch (like latest or main). The registry includes automated vulnerability scanning that checks your images for known security issues in base images, system packages, and application dependencies. When vulnerabilities are detected, you receive detailed reports with severity levels and remediation guidance. Access to the registry is controlled through authentication and authorization, ensuring only authorized users and systems can pull or push images. The registry also supports image retention policies to automatically clean up old images and manage storage costs - for example, keeping only the last 10 versions of each image or deleting images older than 90 days. Images are stored with redundancy and backed up regularly to ensure they are always available when needed for deployments or rollbacks.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Environment Consistency</h3>
            <p>
              One of Docker greatest benefits is environment consistency. The same container image that runs on a developer laptop runs identically in testing, staging, and production environments. This eliminates environment-specific bugs and configuration issues that plague traditional deployments where different environments might have different versions of system libraries, different configurations, or missing dependencies. With Docker, if it works in development, it will work in production because it is literally the same container. Configuration differences between environments are handled through environment variables, configuration files mounted at runtime, or secrets management systems, not by rebuilding the application. This separation of code and configuration is a best practice that Docker makes easy to implement. Nodesail platform ensures that containers have access to the appropriate configuration for each environment while maintaining the same underlying application code. This approach also makes it easy to reproduce production issues in development - you can run the exact same container locally that is running in production, making debugging much more straightforward.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Resource Efficiency</h3>
            <p>
              Docker containers are significantly more lightweight than traditional virtual machines. While VMs require a full operating system for each instance (including kernel, system services, and libraries), containers share the host OS kernel and only include the application and its dependencies. This means you can run many more containers on the same hardware compared to VMs, maximizing resource utilization and reducing infrastructure costs. A server that might run 10-20 VMs can easily run hundreds of containers. Containers start in seconds rather than minutes, enabling rapid scaling and faster deployments. When traffic increases, new containers can be started almost instantly to handle the load. Nodesail platform uses Docker resource management features to set CPU and memory limits for each container, preventing any single application from consuming excessive resources and ensuring fair resource allocation across all applications. You can specify both resource requests (guaranteed resources) and limits (maximum resources), giving you fine-grained control over resource allocation. The lightweight nature of containers also means lower memory overhead, faster backups, and more efficient use of disk space.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Multi-Stage Builds</h3>
            <p>
              Nodesail supports Docker multi-stage build feature, which allows you to optimize your container images for production. In a multi-stage build, you can use one stage to compile your application with all build tools and dependencies, and another stage to create the final runtime image with only the compiled application and runtime dependencies. This results in much smaller images that are faster to deploy, use less storage, and are more secure because they contain fewer components and potential vulnerabilities. For example, a Node.js application might use a build stage with npm and development dependencies to install packages and build assets, then copy only the production node_modules and built files to a minimal runtime image based on Alpine Linux. A Java application might compile with a full JDK in the build stage, then copy only the JAR file to a minimal JRE runtime image. Smaller images mean faster deployments (less data to transfer), lower storage costs, reduced attack surface (fewer components that could have vulnerabilities), and faster container startup times. Nodesail build system automatically handles multi-stage builds when you define them in your Dockerfile, optimizing each stage for maximum efficiency.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Container Isolation</h3>
            <p>
              Docker provides strong isolation between containers running on the same host. Each container has its own filesystem, network namespace, and process space, preventing containers from interfering with each other. This isolation is achieved through Linux kernel features like namespaces and cgroups, providing security and stability without the overhead of full virtualization. If one container crashes or has a security issue, it does not affect other containers on the same host. Nodesail leverages this isolation to safely run multiple applications from different customers on shared infrastructure while maintaining security and performance guarantees. The isolation also makes it easy to run different versions of the same application side by side, or to test new versions without affecting production workloads. Docker security features include read-only filesystems, capability dropping, and seccomp profiles that further restrict what containers can do, providing defense in depth against potential security issues.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Benefits</h2>
            <p>
              Docker containerization approach provides Nodesail with a consistent, efficient, and secure way to package and deploy applications. By standardizing on containers, we can support any programming language or framework while maintaining a uniform deployment process. The combination of automated builds, private registry, and environment consistency ensures that your applications are always deployed reliably and securely. Docker lightweight nature enables efficient resource utilization, allowing you to run more applications on less infrastructure while maintaining isolation and security between applications. The portability of containers means you are never locked into a specific infrastructure provider - containers can run anywhere Docker is supported, from your laptop to any cloud provider. This flexibility, combined with the operational benefits of faster deployments, easier scaling, and simplified rollbacks, makes Docker an essential component of modern application deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

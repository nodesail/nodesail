export default function GrafanaPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--bg-color))]">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-4 dark:text-white text-gray-900">
          Grafana
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
          Real-time monitoring platform with alerting and analytics
        </p>

        <div className="prose dark:prose-invert max-w-none space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p>
              Grafana is the leading open-source platform for monitoring and observability, used by thousands of companies worldwide to visualize and analyze their infrastructure and application metrics. It provides beautiful, customizable dashboards that transform raw metrics into actionable insights. At Nodesail, Grafana is our observability platform, providing real-time visibility into application performance, infrastructure health, and business metrics. It integrates with our entire monitoring stack to give you a comprehensive view of your systems.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">How Nodesail Uses Grafana</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Real-Time Monitoring</h3>
            <p>
              Grafana provides real-time monitoring of your applications and infrastructure through customizable dashboards. It displays metrics like CPU usage, memory consumption, disk I/O, network traffic, application response times, error rates, and request throughput. These metrics are collected by Prometheus and other data sources, then visualized in Grafana with graphs, gauges, heatmaps, and other visualization types. Dashboards update in real-time, allowing you to see exactly what is happening in your systems at any moment. You can drill down from high-level overview dashboards to detailed views of specific services or components. Nodesail provides pre-configured dashboards for common scenarios like application performance, Kubernetes cluster health, and database metrics, while also allowing you to create custom dashboards tailored to your specific needs.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Custom Dashboards</h3>
            <p>
              Grafana powerful dashboard builder allows you to create custom visualizations that match your exact monitoring needs. You can combine multiple data sources in a single dashboard, create complex queries to aggregate and transform metrics, and use variables to make dashboards dynamic and reusable. Dashboards can be organized into folders, shared with team members, and exported as JSON for version control. Nodesail provides a library of pre-built dashboard templates for common use cases - application performance monitoring, infrastructure monitoring, business metrics, and more. These templates can be used as-is or customized to fit your requirements. You can also create dashboards from scratch using Grafana intuitive drag-and-drop interface, choosing from dozens of visualization types including time series graphs, bar charts, pie charts, tables, and stat panels.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Alerting System</h3>
            <p>
              Grafana includes a sophisticated alerting system that monitors your metrics and notifies you when problems occur. You can define alert rules based on metric thresholds, rate of change, or complex queries. When an alert triggers, Grafana can send notifications through multiple channels - email, Slack, PagerDuty, Microsoft Teams, webhooks, and many others. Alerts can be configured with different severity levels, and you can set up notification policies to route alerts to the right people based on severity, time of day, or other criteria. Grafana also supports alert silencing and maintenance windows to prevent alert fatigue during planned maintenance. The alerting system includes features like alert grouping, deduplication, and auto-resolution to ensure you receive actionable notifications without being overwhelmed. Nodesail helps you configure alerts for critical metrics like high error rates, resource exhaustion, or application downtime.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Log Aggregation</h3>
            <p>
              Grafana integrates with Loki, a log aggregation system designed to work seamlessly with Grafana. Loki collects logs from all your containers and applications, indexes them efficiently, and makes them searchable through Grafana interface. You can view logs alongside metrics in the same dashboard, making it easy to correlate application behavior with log events. When investigating an issue, you can see a spike in error rates on a graph and immediately view the corresponding error logs below. Grafana log viewer supports powerful query syntax for filtering and searching logs, including regular expressions and label-based filtering. You can also create alerts based on log patterns, such as triggering an alert when a specific error message appears in logs. This unified view of metrics and logs significantly speeds up troubleshooting and root cause analysis.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Performance Analytics</h3>
            <p>
              Beyond real-time monitoring, Grafana provides powerful analytics capabilities for understanding long-term trends and patterns. You can analyze historical data to identify performance degradation over time, understand usage patterns, and plan capacity. Grafana supports complex queries that can aggregate, transform, and correlate metrics from multiple sources. You can calculate percentiles to understand typical and worst-case performance, identify anomalies using statistical functions, and forecast future resource needs based on historical trends. The platform also supports annotations that let you mark significant events like deployments or incidents on your graphs, making it easy to correlate changes in metrics with specific events. These analytics capabilities help you make data-driven decisions about infrastructure scaling, performance optimization, and capacity planning.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">Multi-Tenant Support</h3>
            <p>
              Grafana supports multi-tenancy through organizations, teams, and fine-grained access control. Nodesail uses these features to provide isolated monitoring environments for different teams or projects. Each team can have their own dashboards, data sources, and alert rules, with access controlled through role-based permissions. You can share dashboards with specific users or teams, or make them public for read-only access. This makes Grafana suitable for organizations of any size, from small teams to large enterprises with complex organizational structures. The platform also supports single sign-on integration, making it easy to manage user access through your existing identity provider.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Benefits</h2>
            <p>
              Grafana provides Nodesail with a comprehensive observability platform that makes it easy to understand what is happening in your systems. The combination of real-time monitoring, custom dashboards, intelligent alerting, and log aggregation gives you complete visibility into application performance and infrastructure health. By identifying issues before they impact users and providing the data needed to quickly diagnose problems, Grafana helps ensure high availability and optimal performance. The platform flexibility and extensive integration ecosystem make it suitable for monitoring any type of application or infrastructure, from simple web applications to complex microservices architectures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

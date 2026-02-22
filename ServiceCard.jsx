const ServiceCard = ({ icon, title, description, tags = [] }) => (
  <div className="group bg-cc-surface border border-cc-border rounded-2xl p-6 hover:border-cc-accent/40 transition-all duration-200">
    <div className="w-11 h-11 bg-cc-accent/10 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:bg-cc-accent/20 transition-colors">
      {icon}
    </div>
    <h3 className="text-base font-bold text-white mb-2">{title}</h3>
    <p className="text-sm text-cc-muted leading-relaxed mb-4">{description}</p>
    {tags.length > 0 && (
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className="text-[10px] font-bold uppercase tracking-wider bg-cc-surface2 text-cc-muted px-2.5 py-1 rounded-md">
            {tag}
          </span>
        ))}
      </div>
    )}
  </div>
);

export default ServiceCard;

# Activate and configure extensions
# https://middlemanapp.com/advanced/configuration/#configuring-extensions

activate :autoprefixer do |prefix|
  prefix.browsers = "last 2 versions"
end

# Layouts
# https://middlemanapp.com/basics/layouts/

# Per-page layout changes
page '/*.xml', layout: false
page '/*.json', layout: false
page '/*.txt', layout: false

# With alternative layout
# page '/path/to/file.html', layout: 'other_layout'

# Proxy pages
# https://middlemanapp.com/advanced/dynamic-pages/

# proxy(
#   '/this-page-has-no-template.html',
#   '/template-file.html',
#   locals: {
#     which_fake_page: 'Rendering a fake page with a local variable'
#   },
# )

# Helpers
# Methods defined in the helpers block are available in templates
# https://middlemanapp.com/basics/helper-methods/

# helpers do
#   def some_helper
#     'Helping'
#   end
# end

# Build-specific configuration
# https://middlemanapp.com/advanced/configuration/#environment-specific-settings

# configure :build do
#   activate :minify_css
#   activate :minify_javascript
# end

# config.rb
activate :directory_indexes  # Allows pretty URLs without .html

# Define custom routes here

# One page per project from data/projects.yml
ignore '/work/template.html'
data.projects.each do |p|
  proxy "/work/#{p.slug}/index.html", '/work/template.html', locals: { project: p }
end

# Old addresses point to the new pages, so links on your CV etc. still work
{
  'planstonight'   => 'plans-tonight',
  'wpu'            => 'wpu',
  'kollab'         => 'kollab',
  'alterphorm'     => 'alterphorm',
  'gallery'        => 'zines-print',
  'photography'    => 'photography',
  'work/unconscious-city' => 'growing-signals',
  'work/sankofa-flora'   => 'wpu'
}.each do |old, slug|
  redirect "#{old}/index.html", to: "/work/#{slug}/"
end

helpers do
  # Sections shown down the side and as filters on the home page
  def project_groups
    [['spatial', 'Spatial'], ['web', 'Web & Brand'], ['photo', 'Print & Photo']]
  end

  # "2022–25" counts as 2025, so ranges sort by their latest year
  def year_key(p)
    nums = p.year.to_s.scan(/\d+/)
    return 0 if nums.empty?
    last = nums.last
    last = nums.first[0, 2] + last if last.length == 2
    last.to_i
  end

  # Newest first inside each section, then sections in the order above.
  # Projects with the same year keep their order from projects.yml.
  def projects_in_order
    order = project_groups.map(&:first)
    data.projects.reject { |p| p.not_live }.each_with_index
        .sort_by { |p, i| [order.index(p.group) || 99, -year_key(p), i] }
        .map(&:first)
  end
end

# not_live: true in projects.yml hides the project everywhere (local and live)
data.projects.each { |p| ignore "/work/#{p.slug}/index.html" if p.not_live }

# The live address, used for link previews (change if the domain changes)
config[:site_url] = 'https://cadeyrnrattur.me'  # change to .com once that domain is live

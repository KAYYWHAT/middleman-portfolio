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
  'supldarkmatter' => 'supl',
  'alterphorm'     => 'alterphorm',
  'gallery'        => 'zines-print',
  'photography'    => 'photography'
}.each do |old, slug|
  redirect "#{old}/index.html", to: "/work/#{slug}/"
end

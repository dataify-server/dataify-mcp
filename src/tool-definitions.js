const jsonFormat = {
  name: "json",
  description: "Output format: 1 JSON, 2 JSON+HTML, 3 HTML, 4 light JSON where supported.",
  default: "1",
  required: true,
};

const noCache = {
  name: "no_cache",
  description: "Set true to bypass Dataify cache. Defaults to false.",
  default: "false",
};

const q = (defaultValue = "pizza") => ({
  name: "q",
  description: "Search query.",
  default: defaultValue,
  required: true,
});

const fileName = {
  name: "file_name",
  description: "Builder file_name field. Defaults to {{TasksID}}.",
  default: "{{TasksID}}",
};

const spiderId = (defaultValue, enumValues = []) => ({
  name: "spider_id",
  description: "Dataify Builder spider_id. Choose the collection mode.",
  default: defaultValue,
  required: true,
  enum: enumValues.length ? enumValues : undefined,
});

const stringParam = (name, description, defaultValue = "", required = false, enumValues = undefined) => ({
  name,
  description,
  default: defaultValue,
  required,
  enum: enumValues,
});

const intParam = (name, description, defaultValue, min, max) => ({
  name,
  description,
  valueType: "integer",
  default: defaultValue,
  min,
  max,
});

const serp = (name, engine, description, parameters) => ({
  name,
  type: "serp",
  engine,
  description,
  parameters,
});

const builder = (name, spiderName, defaultSpiderId, description, parameters, options = {}) => ({
  name,
  type: "builder",
  description,
  builder: {
    spiderName,
    defaultSpiderId,
    spiderErrors: "true",
    universalParams: options.universalParams ?? [],
    parameterGroups: options.parameterGroups,
  },
  parameters: [spiderId(defaultSpiderId, options.spiderIds ?? [defaultSpiderId]), ...parameters, fileName],
});

const unsupported = (name, description, parameters = []) => ({
  name,
  type: "unsupported",
  description,
  parameters,
});

const googleCommon = [jsonFormat, stringParam("gl", "Google country or region code."), stringParam("hl", "Google language code."), noCache];

export const toolDefinitions = [
  {
    name: "request_web_unlocker",
    type: "web_unlocker",
    description: "Call Dataify Web Unlocker to fetch rendered HTML or PNG for a URL.",
    parameters: [
      stringParam("url", "Target URL to unlock.", "", true),
      stringParam("type", "Output format: html, png, or comma-separated values.", "html"),
      stringParam("js_render", "Whether to render JavaScript: True or False.", "True"),
      stringParam("block_resources", "Comma-separated resources to block, such as javascript or css."),
      stringParam("clean_content", "Comma-separated content types to remove from returned content, such as javascript or css."),
      stringParam("country", "Proxy country or region code.", "us"),
      stringParam("headers", "Custom request headers as a JSON string."),
      stringParam("cookies", "Custom cookies as a JSON string."),
      stringParam("wait", "Additional wait time in milliseconds."),
      stringParam("wait_for", "CSS selector to wait for before returning."),
      stringParam("follow_redirect", "Whether to follow HTTP redirects: True or False.", "True"),
    ],
  },

  serp("google_search", "google", "Search public web pages with Google through Dataify SERP API.", [
    q("pizza"), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"),
    stringParam("gl", "Country or region code."), stringParam("hl", "Language code."),
    stringParam("cr", "Country restriction, e.g. countryFRIcountryDE."),
    stringParam("lr", "Language restriction, e.g. lang_frIlang_de."),
    stringParam("location", "Search location."), stringParam("uule", "Google encoded location."),
    stringParam("start", "Result offset for pagination.", "0"), stringParam("tbs", "Advanced search parameter."),
    stringParam("safe", "Safe search value, such as active or off."), stringParam("nfpr", "Exclude auto-corrected spelling results."),
    stringParam("filter", "Similar/omitted results filter.", "1"), stringParam("device", "desktop, tablet, or mobile.", "desktop"),
    stringParam("render_js", "Set true to execute page scripts and return rendered HTML."), noCache,
    stringParam("ai_overview", "Whether to fetch Google AI Overview content."),
  ]),
  serp("google_ai_mode", "google_ai_mode", "Query Google AI Mode through Dataify SERP API.", [
    q("pizza"), jsonFormat, stringParam("location", "Search location."), stringParam("uule", "Google encoded location."), noCache,
    stringParam("gl", "Country or region code."), stringParam("hl", "Language code."),
  ]),
  serp("google_news", "google_news", "Query Google News through Dataify SERP API.", [
    q("pizza"), ...googleCommon, stringParam("topic_token", "Google News topic token."),
    stringParam("kgmid", "Knowledge graph topic or location ID."),
    stringParam("publication_token", "Publication token."), stringParam("section_token", "Section token."),
    stringParam("story_token", "Story token."), stringParam("so", "Sort mode: 0 relevance, 1 date.", "0"),
  ]),
  serp("google_images", "google_images", "Search Google Images through Dataify SERP API.", [
    q("pizza"), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"),
    stringParam("gl", "Country or region code."), stringParam("hl", "Language code."),
    stringParam("cr", "Country restriction."), stringParam("lr", "Language restriction."),
    stringParam("location", "Search location."), stringParam("uule", "Google encoded location."),
    stringParam("lat", "GPS latitude."), stringParam("lon", "GPS longitude."), stringParam("radius", "Search radius in meters."),
    stringParam("start", "Result offset.", "0"), stringParam("tbm", "Search type; default is isch.", "isch"),
    stringParam("ludocid", "Google local CID."), stringParam("lsig", "Knowledge graph/map view signature."),
    stringParam("kgmid", "Knowledge graph ID."), stringParam("si", "Cached search parameter."),
    stringParam("ibp", "Layout/expansion parameter."), stringParam("uds", "Google filter string."),
    stringParam("tbs", "Advanced search parameter."), stringParam("safe", "Safe search value."),
    stringParam("nfpr", "Exclude auto-corrected spelling results."), stringParam("filter", "Similar/omitted results filter.", "1"),
    stringParam("device", "desktop, tablet, or mobile.", "desktop"), stringParam("render_js", "Set true to render JS."),
    noCache, stringParam("ai_overview", "Whether to fetch AI Overview content."),
  ]),
  serp("google_maps", "google_maps", "Search Google Maps through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("ll", "GPS coordinate string such as @40.7455,-74.0083,14z."),
    stringParam("location", "Search origin location."), stringParam("lat", "Latitude."), stringParam("lon", "Longitude."),
    stringParam("z", "Zoom level."), stringParam("m", "Map height in meters."), stringParam("nearby", "Bias nearby results."),
    stringParam("google_domain", "Google domain.", "google.com"), stringParam("hl", "Language code."), stringParam("gl", "Country code."),
    stringParam("start", "Result offset.", "0"), stringParam("type", "Search type, such as search or place."),
    stringParam("data", "Deprecated Google Maps data filter."), stringParam("place_id", "Google place ID."),
    stringParam("data_cid", "Google CID."), noCache,
  ]),
  serp("google_flights", "google_flights", "Search Google Flights through Dataify SERP API.", [
    stringParam("departure_id", "Departure airport code or kgmid."), stringParam("arrival_id", "Arrival airport code or kgmid."),
    jsonFormat, stringParam("gl", "Country code."), stringParam("hl", "Language code."), stringParam("currency", "Currency code.", "USD"),
    stringParam("type", "Flight type: 1 round trip, 2 one way, 3 multi-city.", "1"), stringParam("outbound_date", "Outbound date YYYY-MM-DD."),
    stringParam("return_date", "Return date YYYY-MM-DD."), stringParam("travel_class", "Travel class.", "1"),
    stringParam("multi_city_json", "Multi-city flight JSON."), stringParam("show_hidden", "Include hidden flights.", "false"),
    stringParam("exclude_basic", "Exclude basic economy.", "false"), stringParam("deep_search", "Enable deep search.", "false"),
    stringParam("adults", "Adult passengers.", "1"), stringParam("children", "Child passengers.", "0"),
    stringParam("infants_in_seat", "Infants in seat.", "0"), stringParam("infants_on_lap", "Infants on lap.", "0"),
    stringParam("sort_by", "Sort mode.", "1"), stringParam("stops", "Stops filter.", "0"),
    stringParam("exclude_airlines", "Comma-separated airline codes to exclude."), stringParam("include_airlines", "Comma-separated airline codes to include."),
    stringParam("bags", "Carry-on bags.", "0"), stringParam("max_price", "Maximum price."),
    stringParam("outbound_times", "Outbound time range."), stringParam("return_times", "Return time range."),
    stringParam("emissions", "Emission level filter."), stringParam("layover_duration", "Layover duration range."),
    stringParam("exclude_conns", "Connection airport codes to exclude."), stringParam("max_duration", "Maximum duration in minutes."),
    stringParam("departure_token", "Token for selected departure flight."), noCache,
  ]),
  serp("google_jobs", "google_jobs", "Search Google Jobs through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"), stringParam("gl", "Country code."),
    stringParam("hl", "Language code."), stringParam("location", "Search location."), stringParam("uule", "Encoded location."),
    stringParam("next_page_token", "Next page token."), stringParam("chips", "Google Jobs chips filter."),
    stringParam("lrad", "Location radius."), stringParam("ltype", "Location type."), stringParam("uds", "Google filter string."), noCache,
  ]),
  serp("google_local", "google_local", "Search Google Local through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"), stringParam("gl", "Country code."),
    stringParam("hl", "Language code."), stringParam("location", "Search location."), stringParam("uule", "Encoded location."),
    stringParam("start", "Result offset.", "0"), stringParam("ludocid", "Google local CID."), stringParam("tbs", "Advanced search parameter."), noCache,
  ]),
  serp("google_videos", "google_videos", "Search Google Videos through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"), stringParam("gl", "Country code."),
    stringParam("hl", "Language code."), stringParam("location", "Search location."), stringParam("uule", "Encoded location."),
    stringParam("start", "Result offset.", "0"), stringParam("tbs", "Advanced search parameter."), noCache,
    stringParam("lr", "Language restriction."), stringParam("safe", "Safe search value."), stringParam("nfpr", "Exclude auto-corrected spelling results."),
    stringParam("filter", "Similar/omitted results filter.", "1"),
  ]),
  serp("google_shopping", "google_shopping", "Search Google Shopping through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("google_domain", "Google domain.", "google.com"), stringParam("gl", "Country code."),
    stringParam("hl", "Language code."), stringParam("location", "Search location."), stringParam("uule", "Encoded location."),
    stringParam("start", "Result offset.", "0"), stringParam("shoprs", "Google Shopping filter token."),
    stringParam("min_price", "Minimum price."), stringParam("max_price", "Maximum price."), stringParam("sort_by", "Sort mode."),
    stringParam("free_shipping", "Free shipping filter."), stringParam("on_sale", "On sale filter."), stringParam("small_business", "Small business filter."), noCache,
  ]),
  serp("google_trends", "google_trends", "Query Google Trends through Dataify SERP API.", [
    q("pizza"), jsonFormat, stringParam("hl", "Language code."), stringParam("geo", "Geo code."),
    stringParam("region", "Region mode."), stringParam("data_type", "Trends data type."), stringParam("tz", "Timezone offset.", "420"),
    stringParam("cat", "Category.", "0"), stringParam("gprop", "Google property."), stringParam("date", "Date range."),
    stringParam("csv", "Return CSV flag."), stringParam("include_low_search_volume", "Include low search volume regions."), noCache,
  ]),
  serp("google_play", "google_play", "Search Google Play through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("hl", "Language code."), stringParam("gl", "Country code.", "us"),
    stringParam("apps_category", "Apps category."), stringParam("next_page_token", "Next page token."),
    stringParam("section_page_token", "Section page token."), stringParam("chart", "Chart name."),
    stringParam("see_more_token", "See more token."), stringParam("store_device", "Store device."), stringParam("age", "Age filter."), noCache,
  ]),
  serp("google_scholar", "google_scholar", "Search Google Scholar through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("hl", "Language code."), stringParam("lr", "Language restriction."),
    stringParam("start", "Result offset.", "0"), stringParam("num", "Number of results.", "10"), stringParam("cites", "Citation ID."),
    stringParam("as_ylo", "Start publication year."), stringParam("as_yhi", "End publication year."),
    stringParam("scisbd", "Sort by date flag.", "0"), stringParam("cluster", "Cluster ID."), stringParam("as_sdt", "Search type.", "0"),
    stringParam("safe", "Safe search value."), stringParam("filter", "Similar/omitted results filter.", "1"),
    stringParam("as_vis", "Include citations/patents visibility.", "0"), stringParam("as_rr", "Review articles flag.", "0"), noCache,
  ]),
  serp("google_finance", "google_finance", "Query Google Finance through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("hl", "Language code."), stringParam("window", "Time window.", "1D"), noCache,
  ]),
  serp("google_hotels", "google_hotels", "Search Google Hotels through Dataify SERP API.", [
    q("pizza"), jsonFormat, stringParam("hl", "Language code."), stringParam("gl", "Country code."), stringParam("currency", "Currency.", "USD"),
    stringParam("check_in_date", "Check-in date YYYY-MM-DD.", "", true), stringParam("check_out_date", "Check-out date YYYY-MM-DD.", "", true),
    stringParam("adults", "Adult guests.", "2"), stringParam("children", "Child guests.", "0"), stringParam("children_ages", "Comma-separated child ages."),
    stringParam("sort_by", "Sort mode."), stringParam("min_price", "Minimum price."), stringParam("max_price", "Maximum price."),
    stringParam("property_types", "Property types."), stringParam("amenities", "Amenities."), stringParam("rating", "Rating filter."),
    stringParam("brands", "Hotel brands."), stringParam("hotel_class", "Hotel class."), stringParam("free_cancellation", "Free cancellation flag."),
    stringParam("special_offers", "Special offers flag."), stringParam("eco_certified", "Eco certified flag."), stringParam("vacation_rentals", "Vacation rentals flag."),
    stringParam("bedrooms", "Bedrooms.", "0"), stringParam("bathrooms", "Bathrooms.", "0"), stringParam("next_page_token", "Next page token."),
    noCache, stringParam("property_token", "Property token."),
  ]),
  serp("google_patents", "google_patents", "Search Google Patents through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("page", "Page number.", "1"), stringParam("num", "Number of results."),
    stringParam("sort", "Sort mode."), stringParam("clustered", "Clustered flag."), stringParam("dups", "Duplicate mode.", "family"),
    stringParam("patents", "Include patents.", "true"), stringParam("scholar", "Include scholar results.", "false"),
    stringParam("before", "Before date."), stringParam("after", "After date."), stringParam("inventor", "Inventor filter."),
    stringParam("assignee", "Assignee filter."), stringParam("country", "Country filter."), stringParam("language", "Language filter."),
    stringParam("status", "Patent status."), stringParam("type", "Patent type."), stringParam("litigation", "Litigation filter."), noCache,
  ]),
  serp("google_lens", "google_lens", "Search by image with Google Lens through Dataify SERP API.", [
    stringParam("url", "Image URL.", "", true), jsonFormat, stringParam("hl", "Language code."), stringParam("country", "Country code."),
    stringParam("type", "Lens search type.", "all", false, ["all", "products", "about_this_image", "exact_matches", "visual_matches"]),
    stringParam("q", "Additional query."), stringParam("safe", "Safe search value."), noCache,
  ]),
  serp("yandex_search", "yandex", "Search Yandex through Dataify SERP API.", [
    stringParam("text", "Search text.", "", true), jsonFormat, stringParam("yandex_domain", "Yandex domain.", "yandex.com"),
    stringParam("lang", "Language.", "en"), stringParam("lr", "Region ID."), stringParam("p", "Page number.", "0"),
    stringParam("family_mode", "Family mode.", "1"), stringParam("fix_typo", "Fix typo flag.", "true"),
    stringParam("groups_on_page", "Results per page.", "10"), noCache,
  ]),
  serp("duckduckgo_search", "duckduckgo", "Search DuckDuckGo through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("kl", "DuckDuckGo region code."), stringParam("search_assist", "Search assist flag.", "false"),
    stringParam("safe", "Safe search mode.", "-1"), stringParam("df", "Date filter."), stringParam("start", "Result offset.", "0"),
    stringParam("m", "Maximum results.", "10"), noCache,
  ]),
  serp("bing_images", "bing_images", "Search Bing Images through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("mkt", "Market code."), stringParam("cc", "Country code."),
    stringParam("first", "Result offset.", "0"), stringParam("count", "Result count."),
    stringParam("imagesize", "Image size filter."), stringParam("color2", "Color filter."), stringParam("photo", "Photo style filter."),
    stringParam("aspect", "Aspect ratio filter."), stringParam("face", "Face filter."), stringParam("age", "Age/date filter."),
    stringParam("license", "License filter."), noCache,
  ]),
  serp("bing_maps", "bing_maps", "Search Bing Maps through Dataify SERP API.", [
    q(""), jsonFormat, stringParam("cp", "Map coordinate pair."), stringParam("setlang", "Language code."),
    stringParam("place_id", "Bing place ID."), stringParam("first", "Result offset.", "0"), stringParam("count", "Result count."), noCache,
  ]),
  serp("bing_news", "bing_news", "Search Bing News through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("mkt", "Market code."), stringParam("cc", "Country code."),
    stringParam("first", "Result offset.", "0"), stringParam("count", "Result count."), stringParam("qft", "Date sort/filter parameter."),
    stringParam("safeSearch", "Safe search: Off, Moderate, or Strict."), noCache,
  ]),
  serp("bing_search", "bing", "Search Bing web results through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("location", "Search location."), stringParam("lat", "Latitude."), stringParam("lon", "Longitude."),
    stringParam("mkt", "Market code."), stringParam("cc", "Country code."), stringParam("first", "Result offset.", "0"),
    stringParam("safeSearch", "Safe search: Off, Moderate, or Strict."), stringParam("filters", "Bing filters string."), noCache,
  ]),
  serp("bing_shopping", "bing_shopping", "Search Bing Shopping through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("mkt", "Market code."), stringParam("cc", "Country code."),
    stringParam("efirst", "Shopping result offset."), stringParam("filters", "Bing filters string."), noCache,
  ]),
  serp("bing_videos", "bing_videos", "Search Bing Videos through Dataify SERP API.", [
    q("Pizza"), jsonFormat, stringParam("mkt", "Market code."), stringParam("cc", "Country code."),
    stringParam("setlang", "Language code."), stringParam("first", "Result offset.", "0"), stringParam("length", "Video length filter."),
    stringParam("date", "Date filter."), stringParam("resolution", "Resolution filter."), stringParam("source_site", "Source site filter."),
    stringParam("price", "Price filter."), noCache,
  ]),

  builder("airbnb_product", "airbnb.com", "airbnb_product_by-searchurl", "Submit an Airbnb property information Builder task.", [
    stringParam("searchurl", "Airbnb search URL.", "https://www.airbnb.com/s/Greece/homes?query=Greece", true),
    stringParam("country", "Country typeValue.", "HK"),
  ]),
  builder("amazon_comment", "amazon.com", "amazon_comment_by-url", "Submit an Amazon comments Builder task.", [
    stringParam("url", "Amazon product URL.", "https://www.amazon.com/HISDERN-Checkered-Handkerchief-Classic-Necktie/dp/B0BRXPR726", true),
  ]),
  builder("amazon_product_list", "amazon.com", "amazon_product-list_by-keywords-domain", "Submit an Amazon product list Builder task.", [
    stringParam("keyword", "Search keyword.", "X-box", true), stringParam("domain", "Amazon domain.", "https://www.amazon.com/", true),
    stringParam("page_turning", "Pages to collect.", "1"),
  ]),
  builder("amazon_seller", "amazon.com", "amazon_seller_by-url", "Submit an Amazon seller Builder task.", [
    stringParam("url", "Amazon seller URL.", "https://www.amazon.com/sp?ie=UTF8&seller=ADZ7LD48GVFQJ", true),
  ]),
  builder("booking_hotellist", "booking.com", "booking_hotellist_by-url", "Submit a Booking hotel list Builder task.", [
    stringParam("url", "Booking hotel URL.", "https://www.booking.com/hotel/gb/westlands-of-pitlochry.en-gb.html#tab-main", true),
  ]),
  builder("facebook_comment", "facebook.com", "facebook_comment_by-comments-url", "Submit a Facebook comments Builder task.", [
    stringParam("url", "Facebook post URL.", "https://www.facebook.com/share/p/1K6xfHFkrK/", true),
    stringParam("get_all_replies", "Whether to collect all replies.", "True"), stringParam("limit_records", "Maximum records.", "10"),
    stringParam("comments_sort", "Comment sorting mode.", "所有评论"),
  ]),
  builder("facebook_post", "facebook.com", "facebook_post_by-posts-url", "Submit a Facebook post Builder task.", [
    stringParam("url", "Facebook post URL.", "https://www.facebook.com/permalink.php", true),
  ]),
  builder("facebook_profile", "facebook.com", "facebook_profile_by-profiles-url", "Submit a Facebook profile Builder task.", [
    stringParam("url", "Facebook profile URL.", "https://www.facebook.com/MayeMusk", true),
  ]),
  builder("google_map_comment", "google.com", "google_map-comment_by-url", "Submit a Google Maps comments Builder task.", [
    stringParam("url", "Google Maps URL.", "", true), stringParam("maximum", "Maximum comments.", "10"),
    stringParam("sort_by", "Sort mode.", "最相关"),
  ]),
  builder("google_play_store_information", "googleplay.google.com", "google_play-store-information_by-url", "Submit a Google Play Store app information Builder task.", [
    stringParam("url", "Google Play Store app URL.", "", true),
  ]),
  builder("google_play_store_reviews", "googleplay.google.com", "google_play-store-reviews_by-url", "Submit a Google Play Store reviews Builder task.", [
    stringParam("url", "Google Play Store app URL.", "", true), stringParam("maximum", "Maximum reviews.", "10"),
  ]),
  builder("google_shopping_info", "google.com", "google_shopping_by-keywords", "Submit a Google Shopping Builder task.", [
    stringParam("keyword", "Shopping keyword.", "", true), stringParam("page_turning", "Pages to collect.", "1"),
  ]),
  builder("indeed_job_listings", "indeed.com", "indeed_job-listings_by-job-url", "Submit an Indeed job listing Builder task.", [
    stringParam("job_url", "Indeed job URL.", "", true),
  ]),
  builder("instagram_comment", "instagram.com", "ins_comment_by-posturl", "Submit an Instagram comments Builder task.", [
    stringParam("posturl", "Instagram post URL.", "", true), stringParam("maximum", "Maximum comments.", "10"),
  ]),
  builder("linkedin_company_information", "linkedin.com", "linkedin_company_information_by-url", "Submit a LinkedIn company information Builder task.", [
    stringParam("url", "LinkedIn company URL.", "", true),
  ]),
  builder("reddit_comment", "reddit.com", "reddit_comment_by-url", "Submit a Reddit comments Builder task.", [
    stringParam("url", "Reddit post URL.", "https://www.reddit.com/r/battlefield2042/comments/1cmqs1d/official_update_on_the_next_battlefield_game/", true),
    stringParam("maximum", "Maximum comments.", "10"), stringParam("sort_by", "Sort mode.", "Best"),
  ]),
  builder("tiktok_comment", "tiktok.com", "tiktok_comment_by-url", "Submit a TikTok comments Builder task.", [
    stringParam("url", "TikTok video URL.", "https://www.tiktok.com/@heymrcat/video/7216019547806092550", true),
    stringParam("page_turning", "Pages to collect.", "1"),
  ]),
  builder("tiktok_posts", "tiktok.com", "tiktok_posts_by-listurl", "Submit a TikTok posts Builder task.", [
    stringParam("url", "TikTok list/discover URL.", "https://www.tiktok.com/discover/dog", true),
    stringParam("num_of_posts", "Number of posts.", "5"),
  ]),
  builder("tiktok_shop", "tiktok.com", "tiktok_shop_by-url", "Submit a TikTok Shop Builder task.", [
    stringParam("url", "TikTok Shop product URL.", "https://www.tiktok.com/shop/pdp/long-sleeve-crew-neck-tee-3-pack-by-galaxy-by-harvic-cotton-blend/1729461570693075200", true),
  ]),
  builder("twitter_post", "x.com", "twitter_post_by-profileurl", "Submit an X/Twitter post Builder task.", [
    stringParam("url", "X/Twitter profile URL.", "https://x.com/elonmusk", true),
  ]),
  builder("youtube_comment", "youtube.com", "youtube_comment_by-id", "Submit a YouTube comments Builder task.", [
    stringParam("video_id", "YouTube video ID.", "8RePenzQH80", true),
    stringParam("load_replies", "Replies to load.", "10"), stringParam("num_of_comments", "Number/comment mode.", "Top comments"),
  ]),
  builder("youtube_product", "youtube.com", "youtube_product_by-id", "Submit a YouTube product/subtitle Builder task.", [
    stringParam("video_id", "YouTube video ID.", "8RePenzQH80", true),
    stringParam("subtitles_language", "Subtitle language typeValue.", "ab"), stringParam("subtitles_type", "auto_generated or uploader_provided.", "auto_generated"),
    stringParam("selected_only", "Whether to download selected spec only.", "false"),
  ], { universalParams: ["subtitles_language", "subtitles_type", "selected_only"] }),
  builder("youtube_transcript", "youtube.com", "youtube_transcript_by-id", "Submit a YouTube transcript Builder task.", [
    stringParam("video_id", "YouTube video ID.", "8RePenzQH80", true),
    stringParam("subtitles_language", "Subtitle language typeValue.", "ab"), stringParam("subtitles_type", "auto_generated or uploader_provided.", "auto_generated"),
    stringParam("selected_only", "Whether to download selected spec only.", "false"),
  ], { universalParams: ["subtitles_language", "subtitles_type", "selected_only"] }),
  builder("youtube_audio", "youtube.com", "youtube_audio_by-url", "Submit a YouTube audio Builder task.", [
    stringParam("url", "YouTube video URL.", "https://www.youtube.com/watch?v=_SdpvpvVrLY", true),
    stringParam("subtitles_language", "Subtitle language typeValue.", "ab"), stringParam("selected_only", "Whether to use selected spec only.", "false"),
    stringParam("kilohertz", "Audio sample rate option.", "<=48000"), stringParam("is_subtitles", "Whether to include subtitles.", "false"),
    stringParam("audio_format", "Audio format.", "opus"), stringParam("bitrate", "Bitrate option.", "<=320"),
  ], { universalParams: ["subtitles_language", "selected_only", "kilohertz", "is_subtitles", "audio_format", "bitrate"] }),
  builder("youtube_video", "youtube.com", "youtube_video_by-url", "Submit a YouTube video download Builder task.", [
    stringParam("url", "YouTube video URL.", "https://www.youtube.com/watch?v=_SdpvpvVrLY", true),
    stringParam("subtitles_language", "Subtitle language typeValue.", "ab"), stringParam("selected_only", "Whether to use selected spec only.", "false"),
    stringParam("resolution", "Resolution option.", "<=360p"), stringParam("video_codec", "Video codec.", "vp9"),
    stringParam("audio_format", "Audio format.", "opus"), stringParam("bitrate", "Bitrate option.", "<=320"),
  ], { universalParams: ["subtitles_language", "selected_only", "resolution", "video_codec", "audio_format", "bitrate"] }),
  builder("zillow_product", "zillow.com", "zillow_product_by-filter", "Submit a Zillow product/property Builder task.", [
    stringParam("keywords-location", "Location keyword.", "South Bend", true), stringParam("listingCategory", "Listing category.", "For Rent"),
    stringParam("HomeType", "Home type.", "Houses"), stringParam("days_on_zillow", "Days on Zillow.", "Any"), stringParam("maximum", "Maximum records.", "10"),
  ]),
];

const multiBuilderTools = [
  builder("amazon_product", "amazon.com", "amazon_product_by-asin", "Submit an Amazon product Builder task.", [
    stringParam("asin", "Amazon ASIN.", "B0BZYCJK89"), stringParam("url", "Amazon product/category URL."),
    stringParam("category_url", "Amazon category URL."), stringParam("keyword", "Search keyword.", "coffee"),
    stringParam("zip_code", "Zip code.", "94107"), stringParam("page_turning", "Pages to collect.", "2"),
    stringParam("lowest_price", "Lowest price.", "20"), stringParam("highest_price", "Highest price.", "50"),
    stringParam("sort_by", "Sort mode.", "畅销排行"), stringParam("collect_subcategories", "Collect subcategories flag."),
  ], {
    spiderIds: ["amazon_product_by-asin", "amazon_product_by-url", "amazon_product_by-keywords", "amazon_product_by-category-url", "amazon_product_by-best-sellers"],
    parameterGroups: {
      "amazon_product_by-asin": ["asin"],
      "amazon_product_by-url": ["url", "zip_code"],
      "amazon_product_by-keywords": ["keyword", "page_turning", "lowest_price", "highest_price"],
      "amazon_product_by-category-url": ["url", "category_url", "page_turning", "sort_by", "collect_subcategories"],
      "amazon_product_by-best-sellers": ["url", "page_turning"],
    },
  }),
  builder("amazon_global_product", "amazon.com", "amazon_global-product_by-url", "Submit an Amazon Global product Builder task.", [
    stringParam("url", "Amazon product/category URL."), stringParam("maximum", "Maximum records.", "5"),
    stringParam("sort_by", "Sort mode.", "畅销排行"), stringParam("get_sponsored", "Collect sponsored products.", "true"),
    stringParam("keyword", "Search keyword.", "coffee"), stringParam("domain", "Amazon domain.", "https://www.amazon.com"),
    stringParam("brands", "Brand filter.", "Adidas"), stringParam("page_turning", "Pages to collect.", "2"),
    stringParam("lowest_price", "Lowest price.", "20"), stringParam("highest_price", "Highest price.", "50"),
  ], {
    spiderIds: ["amazon_global-product_by-url", "amazon_global-product_by-category-url", "amazon_global-product_by-keywords", "amazon_global-product_by-keywords-brand"],
    parameterGroups: {
      "amazon_global-product_by-url": ["url", "maximum", "get_sponsored"],
      "amazon_global-product_by-category-url": ["url", "maximum", "sort_by"],
      "amazon_global-product_by-keywords": ["keyword", "domain", "lowest_price", "highest_price", "page_turning"],
      "amazon_global-product_by-keywords-brand": ["keyword", "brands", "page_turning"],
    },
  }),
  builder("crunchbase_company", "crunchbase.com", "crunchbase_company_by-url", "Submit a Crunchbase company Builder task.", [
    stringParam("url", "Crunchbase company URL."), stringParam("keyword", "Company keyword.", "NetBooster"),
  ], {
    spiderIds: ["crunchbase_company_by-url", "crunchbase_company_by-keywords"],
    parameterGroups: {
      "crunchbase_company_by-url": ["url"],
      "crunchbase_company_by-keywords": ["keyword"],
    },
  }),
  builder("ebay_info", "ebay.com", "ebay_ebay_by-url", "Submit an eBay information Builder task.", [
    stringParam("url", "eBay URL."), stringParam("keywords", "Search keywords.", "baby toys"), stringParam("count", "Maximum count.", "60"),
  ], {
    spiderIds: ["ebay_ebay_by-url", "ebay_ebay_by-category-url", "ebay_ebay_by-keywords", "ebay_ebay_by-listurl"],
    parameterGroups: {
      "ebay_ebay_by-url": ["url"],
      "ebay_ebay_by-category-url": ["url", "count"],
      "ebay_ebay_by-keywords": ["keywords", "count"],
      "ebay_ebay_by-listurl": ["url", "count"],
    },
  }),
  builder("facebook_event", "facebook.com", "facebook_event_by-eventlist-url", "Submit a Facebook events Builder task.", [
    stringParam("url", "Facebook event list/search URL."),
  ], {
    spiderIds: ["facebook_event_by-eventlist-url", "facebook_event_by-search-url"],
    parameterGroups: {
      "facebook_event_by-eventlist-url": ["url"],
      "facebook_event_by-search-url": ["url"],
    },
  }),
  builder("github_repository", "github.com", "github_repository_by-repo-url", "Submit a GitHub repository Builder task.", [
    stringParam("url", "GitHub repository, search, or file URL."), stringParam("page_turning", "Pages to collect.", "1"),
    stringParam("max_num", "Maximum records.", "15"),
  ], {
    spiderIds: ["github_repository_by-repo-url", "github_repository_by-search-url", "github_repository_by-url"],
    parameterGroups: {
      "github_repository_by-repo-url": ["url"],
      "github_repository_by-search-url": ["url", "page_turning", "max_num"],
      "github_repository_by-url": ["url"],
    },
  }),
  builder("glassdoor_company", "glassdoor.com", "glassdoor_company_by-url", "Submit a Glassdoor company Builder task.", [
    stringParam("url", "Glassdoor company/list URL."), stringParam("location", "Location.", "United States"),
    stringParam("company_name", "Company name.", "Tesla"), stringParam("industries", "Industry.", "Information Technology"),
    stringParam("Job title", "Job title.", "Data"), stringParam("search_url", "Glassdoor search URL."),
    stringParam("max_search_results", "Maximum search results.", "5"),
  ], {
    spiderIds: ["glassdoor_company_by-url", "glassdoor_company_by-inputfilter", "glassdoor_company_by-keywords", "glassdoor_company_by-listurl"],
    parameterGroups: {
      "glassdoor_company_by-url": ["url"],
      "glassdoor_company_by-inputfilter": ["location", "company_name", "industries", "Job title"],
      "glassdoor_company_by-keywords": ["search_url", "max_search_results"],
      "glassdoor_company_by-listurl": ["url"],
    },
  }),
  builder("glassdoor_joblistings", "glassdoor.com", "glassdoor_joblistings_by-url", "Submit a Glassdoor job listings Builder task.", [
    stringParam("url", "Glassdoor job/list URL."), stringParam("keyword", "Job keyword.", "data analyst"),
    stringParam("location", "Location.", "New York"), stringParam("country", "Country.", "US"),
  ], {
    spiderIds: ["glassdoor_joblistings_by-url", "glassdoor_joblistings_by-keywords", "glassdoor_joblistings_by-listurl"],
    parameterGroups: {
      "glassdoor_joblistings_by-url": ["url"],
      "glassdoor_joblistings_by-keywords": ["keyword", "location", "country"],
      "glassdoor_joblistings_by-listurl": ["url"],
    },
  }),
  builder("google_map_details", "google.com", "google_map-details_by-url", "Submit a Google Maps details Builder task.", [
    stringParam("url", "Google Maps URL."), stringParam("CID", "Google CID."), stringParam("keyword", "Search keyword."),
    stringParam("country", "Country.", "us"), stringParam("lat", "Latitude."), stringParam("long", "Longitude."),
    stringParam("zoom_level", "Zoom level."), stringParam("place_id", "Google place ID."),
  ], {
    spiderIds: ["google_map-details_by-url", "google_map-details_by-cid", "google_map-details_by-location", "google_map-details_by-placeid"],
    parameterGroups: {
      "google_map-details_by-url": ["url"],
      "google_map-details_by-cid": ["CID"],
      "google_map-details_by-location": ["keyword", "country", "lat", "long", "zoom_level"],
      "google_map-details_by-placeid": ["place_id"],
    },
  }),
  builder("indeed_companies_info", "indeed.com", "indeed_companies-info_by-company-list-url", "Submit an Indeed companies information Builder task.", [
    stringParam("company_list_url", "Indeed company list URL."), stringParam("keyword", "Keyword."),
    stringParam("industry", "Industry."), stringParam("state", "State."), stringParam("company_url", "Company URL."),
  ], {
    spiderIds: ["indeed_companies-info_by-company-list-url", "indeed_companies-info_by-keyword", "indeed_companies-info_by-industry-and-state", "indeed_companies-info_by-company-url"],
    parameterGroups: {
      "indeed_companies-info_by-company-list-url": ["company_list_url"],
      "indeed_companies-info_by-keyword": ["keyword"],
      "indeed_companies-info_by-industry-and-state": ["industry", "state"],
      "indeed_companies-info_by-company-url": ["company_url"],
    },
  }),
  builder("instagram_profiles", "instagram.com", "ins_profiles_by-username", "Submit an Instagram profiles Builder task.", [
    stringParam("username", "Instagram username."), stringParam("profileurl", "Instagram profile URL."),
  ], {
    spiderIds: ["ins_profiles_by-username", "ins_profiles_by-profileurl"],
    parameterGroups: {
      "ins_profiles_by-username": ["username"],
      "ins_profiles_by-profileurl": ["profileurl"],
    },
  }),
  builder("instagram_reel", "instagram.com", "ins_reel_by-url", "Submit an Instagram Reel Builder task.", [
    stringParam("url", "Instagram reel/list URL."), stringParam("num_of_posts", "Number of posts."),
    stringParam("posts_to_not_include", "Posts to exclude."), stringParam("start_date", "Start date."),
    stringParam("end_date", "End date."),
  ], {
    spiderIds: ["ins_reel_by-url", "ins_allreel_by-url", "ins_reel_by-listurl"],
    parameterGroups: {
      "ins_reel_by-url": ["url"],
      "ins_allreel_by-url": ["url", "num_of_posts", "posts_to_not_include", "start_date", "end_date"],
      "ins_reel_by-listurl": ["url", "num_of_posts"],
    },
  }),
  builder("linkedin_job_listings_information", "linkedin.com", "linkedin_job_listings_information_by-job-listing-url", "Submit a LinkedIn job listings information Builder task.", [
    stringParam("job_listing_url", "LinkedIn job listing URL."), stringParam("job_url", "LinkedIn job URL."),
    stringParam("location", "Location.", "New York"), stringParam("keyword", "Keyword.", "product manager"),
  ], {
    spiderIds: ["linkedin_job_listings_information_by-job-listing-url", "linkedin_job_listings_information_by-job-url", "linkedin_job_listings_information_by-keyword"],
    parameterGroups: {
      "linkedin_job_listings_information_by-job-listing-url": ["job_listing_url"],
      "linkedin_job_listings_information_by-job-url": ["job_url"],
      "linkedin_job_listings_information_by-keyword": ["location", "keyword"],
    },
  }),
  builder("reddit_posts", "reddit.com", "reddit_posts_by-url", "Submit a Reddit posts Builder task.", [
    stringParam("url", "Reddit post/subreddit URL."), stringParam("keyword", "Keyword.", "datascience"),
    stringParam("num_of_posts", "Number of posts.", "10"), stringParam("sort_by", "Sort mode.", "Rising"),
    stringParam("sort_by_time", "Sort time.", "Now"),
  ], {
    spiderIds: ["reddit_posts_by-url", "reddit_posts_by-keywords", "reddit_posts_by-subredditurl"],
    parameterGroups: {
      "reddit_posts_by-url": ["url"],
      "reddit_posts_by-keywords": ["keyword", "num_of_posts", "sort_by", "sort_by_time"],
      "reddit_posts_by-subredditurl": ["url", "num_of_posts", "sort_by"],
    },
  }),
  builder("tiktok_profiles", "tiktok.com", "tiktok_profiles_by-url", "Submit a TikTok profiles Builder task.", [
    stringParam("url", "TikTok profile/list URL."), stringParam("search_url", "TikTok search URL."),
    stringParam("country", "Country.", "us"), stringParam("page_turning", "Pages to collect.", "1"),
  ], {
    spiderIds: ["tiktok_profiles_by-url", "tiktok_profiles_by-listurl"],
    parameterGroups: {
      "tiktok_profiles_by-url": ["url", "country"],
      "tiktok_profiles_by-listurl": ["search_url", "country", "page_turning"],
    },
  }),
  builder("twitter_profile", "x.com", "twitter_profile_by-profileurl", "Submit an X/Twitter profile Builder task.", [
    stringParam("url", "X/Twitter profile URL.", "https://x.com/elonmusk"), stringParam("user_name", "X/Twitter username.", "elonmusk"),
  ], {
    spiderIds: ["twitter_profile_by-profileurl", "twitter_profile_by-username"],
    parameterGroups: {
      "twitter_profile_by-profileurl": ["url"],
      "twitter_profile_by-username": ["user_name"],
    },
  }),
  builder("walmart_product", "walmart.com", "walmart_product_by-url", "Submit a Walmart product Builder task.", [
    stringParam("url", "Walmart product URL."), stringParam("category_url", "Walmart category URL."),
    stringParam("sku", "Walmart SKU.", "439179861"), stringParam("keyword", "Keyword.", "leggins"),
    stringParam("domain", "Walmart domain.", "https://www.walmart.com/"), stringParam("all_variations", "Collect all variations flag."),
    stringParam("page_turning", "Pages to collect.", "1"),
  ], {
    spiderIds: ["walmart_product_by-url", "walmart_product_by-category-url", "walmart_product_by-sku", "walmart_product_by-keywords"],
    parameterGroups: {
      "walmart_product_by-url": ["url", "all_variations"],
      "walmart_product_by-category-url": ["category_url", "all_variations", "page_turning"],
      "walmart_product_by-sku": ["sku", "all_variations"],
      "walmart_product_by-keywords": ["keyword", "domain", "all_variations", "page_turning"],
    },
  }),
  builder("youtube_profiles", "youtube.com", "youtube_profiles_by-keyword", "Submit a YouTube profiles Builder task.", [
    stringParam("keyword", "Keyword.", "MrBeast"), stringParam("page_turning", "Pages to collect.", "1"),
    stringParam("url", "YouTube channel URL.", "https://www.youtube.com/@mrbeast"),
  ], {
    spiderIds: ["youtube_profiles_by-keyword", "youtube_profiles_by-url"],
    parameterGroups: {
      "youtube_profiles_by-keyword": ["keyword", "page_turning"],
      "youtube_profiles_by-url": ["url"],
    },
  }),
  builder("youtube_video_post", "youtube.com", "youtube_video-post_by-url", "Submit a YouTube video post Builder task.", [
    stringParam("url", "YouTube channel, podcast, or explore URL."), stringParam("order_by", "Order by.", "Latest"),
    stringParam("start_index", "Start index.", "1"), stringParam("num_of_posts", "Number of posts.", "5"),
    stringParam("keyword_search", "Search keyword.", "popular music"), stringParam("features", "Features filter.", "All"),
    stringParam("type", "Search type.", "Video"), stringParam("duration", "Duration filter.", "Under 3 minutes"),
    stringParam("upload_date", "Upload date filter.", "上一小时"), stringParam("hashtag", "Hashtag.", "shopping"),
    stringParam("keyword", "Keyword.", "top videos"), stringParam("all_tabs", "Explore all tabs.", "true"),
  ], {
    spiderIds: ["youtube_video-post_by-url", "youtube_video-post_by-search-filters", "youtube_video-post_by-hashtag", "youtube_video-post_by-podcast-url", "youtube_video-post_by-keyword", "youtube_video-post_by-explore"],
    parameterGroups: {
      "youtube_video-post_by-url": ["url", "order_by", "start_index", "num_of_posts"],
      "youtube_video-post_by-search-filters": ["keyword_search", "features", "type", "duration", "upload_date", "num_of_posts"],
      "youtube_video-post_by-hashtag": ["hashtag", "num_of_posts"],
      "youtube_video-post_by-podcast-url": ["url", "num_of_posts"],
      "youtube_video-post_by-keyword": ["keyword", "num_of_posts"],
      "youtube_video-post_by-explore": ["url", "all_tabs"],
    },
  }),
];

toolDefinitions.push(...multiBuilderTools);

toolDefinitions.push(
  unsupported("web_unlock_task", "Query Dataify Web Unlocker task status from internal stores.", [
    stringParam("keyword", "Task ID or domain."), intParam("status", "Task status: -1 all, 0 success, 1 failed.", -1),
    intParam("page", "Page number.", 1, 1), intParam("pageSize", "Page size.", 10, 1, 100),
    intParam("start", "Start Unix timestamp in seconds.", 0), intParam("end", "End Unix timestamp in seconds.", 0),
  ]),
  unsupported("web_unlock_statistics", "Query Dataify Web Unlocker statistics from internal stores.", [
    intParam("start", "Start Unix timestamp in seconds.", 0), intParam("end", "End Unix timestamp in seconds.", 0),
  ]),
  unsupported("scraper_task_list", "Query Dataify scraper and SERP task list from internal stores.", [
    stringParam("keyword", "Task ID or tool name."), intParam("type", "0 all, 1 SERP, 2 scraper.", 0),
    intParam("status", "0 all, -1 processing, 200 success, 400 failed.", 0), intParam("start", "Start Unix timestamp.", 0),
    intParam("end", "End Unix timestamp.", 0), intParam("page", "Page number.", 1, 1), intParam("pageSize", "Page size.", 10, 1, 100),
  ]),
  unsupported("scraper_serp_statistics", "Query Dataify scraper and SERP statistics from internal stores.", [
    intParam("productId", "Product ID.", 0, 0), intParam("crawlerId", "Crawler/tool ID.", 0, 0),
    intParam("start", "Start Unix timestamp.", 0), intParam("end", "End Unix timestamp.", 0),
  ]),
  unsupported("query_user_balance", "Query current Dataify user balance from internal stores."),
  unsupported("query_user_info", "Query current Dataify user profile from internal stores."),
  unsupported("query_user_api_keys", "Query current Dataify user API keys from internal stores."),
  unsupported("query_user_usage", "Query current Dataify user daily credit usage from internal stores.", [
    intParam("start", "Start Unix timestamp.", 0), intParam("end", "End Unix timestamp.", 0),
  ]),
  unsupported("scraper_serp_products", "Query Dataify scraper/SERP product list from internal stores.", [
    intParam("scraperType", "Scraper type: -1 all, 0 SERP, 1 scraper.", -1),
  ]),
  unsupported("scraper_serp_tools", "Query Dataify scraper/SERP tools and prices from internal stores.", [
    intParam("productId", "Product ID.", 0, 1),
  ]),
);

toolDefinitions.sort((left, right) => left.name.localeCompare(right.name));

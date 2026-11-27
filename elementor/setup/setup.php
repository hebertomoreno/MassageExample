<?php
/**
 * Builds the massage example in WordPress + Elementor (free) from shared/content/seed.json:
 * imports placeholder images, sets Elementor global colors/fonts (Site Settings),
 * creates the five pages as Elementor layouts, the menu and the front page.
 *
 * Runs from blueprint.json during `npm run setup` (as admin). Safe to re-run.
 */

if (!defined('ABSPATH')) exit;
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$seed = json_decode(file_get_contents('/shared/content/seed.json'), true);
$s = $seed['settings'];
$log = fn($m) => print("[setup] $m\n");

// ---------------------------------------------------------------- Images
$media = get_option('massage_seed_media', []);
function massage_image(string $file): array {
	global $media;
	if (!empty($media[$file]) && get_post($media[$file])) {
		$id = $media[$file];
	} else {
		$tmp = wp_tempnam($file);
		copy('/shared/placeholders/' . $file, $tmp);
		$id = media_handle_sideload(['name' => $file, 'tmp_name' => $tmp], 0, ucwords(str_replace('-', ' ', pathinfo($file, PATHINFO_FILENAME))));
		if (is_wp_error($id)) throw new Exception($id->get_error_message());
		update_post_meta($id, '_wp_attachment_image_alt', ucwords(str_replace('-', ' ', pathinfo($file, PATHINFO_FILENAME))) . ' (placeholder)');
		$media[$file] = $id;
		update_option('massage_seed_media', $media, false);
	}
	return ['url' => wp_get_attachment_url($id), 'id' => $id, 'source' => 'library', 'alt' => ''];
}

// ---------------------------------------------------------------- Theme (Elementor Site Settings)
$fonts = [
	'classic' => ['Cormorant Garamond', 'Nunito Sans'],
	'modern'  => ['Fraunces', 'Inter'],
	'soft'    => ['Lora', 'Work Sans'],
][$s['fontChoice']] ?? ['Cormorant Garamond', 'Nunito Sans'];

update_option('elementor_local_google_fonts', '1'); // self-host Google Fonts
update_option('elementor_disable_color_schemes', 'yes');
update_option('elementor_disable_typography_schemes', 'yes');

$kit = \Elementor\Plugin::$instance->kits_manager->get_active_kit();
$kit->update_settings(array_merge($kit->get_settings(), [
	'system_colors' => [
		['_id' => 'primary', 'title' => 'Primary', 'color' => strtoupper($s['primaryColor'])],
		['_id' => 'secondary', 'title' => 'Sand', 'color' => '#F1E9DD'],
		['_id' => 'text', 'title' => 'Text', 'color' => '#2F3430'],
		['_id' => 'accent', 'title' => 'Accent', 'color' => strtoupper($s['accentColor'])],
	],
	'custom_colors' => [
		['_id' => 'sage', 'title' => 'Sage', 'color' => '#E3EADF'],
		['_id' => 'light', 'title' => 'Light', 'color' => '#FBFAF7'],
		['_id' => 'muted', 'title' => 'Muted', 'color' => '#66706A'],
	],
	'system_typography' => [
		['_id' => 'primary', 'title' => 'Headings', 'typography_typography' => 'custom', 'typography_font_family' => $fonts[0], 'typography_font_weight' => '500'],
		['_id' => 'secondary', 'title' => 'Subheadings', 'typography_typography' => 'custom', 'typography_font_family' => $fonts[0], 'typography_font_weight' => '400'],
		['_id' => 'text', 'title' => 'Body', 'typography_typography' => 'custom', 'typography_font_family' => $fonts[1], 'typography_font_weight' => '400'],
		['_id' => 'accent', 'title' => 'Buttons', 'typography_typography' => 'custom', 'typography_font_family' => $fonts[1], 'typography_font_weight' => '600'],
	],
	'body_background_background' => 'classic',
	'body_background_color' => '#FBFAF7',
	'__globals__' => [
		'body_color' => 'globals/colors?id=text',
		'body_typography_typography' => 'globals/typography?id=text',
		'h1_typography_typography' => 'globals/typography?id=primary',
		'h2_typography_typography' => 'globals/typography?id=primary',
		'h3_typography_typography' => 'globals/typography?id=primary',
		'link_normal_color' => 'globals/colors?id=primary',
		'button_background_color' => 'globals/colors?id=primary',
		'button_typography_typography' => 'globals/typography?id=accent',
	],
	'h1_typography_typography' => 'custom',
	'h1_typography_font_size' => ['unit' => 'px', 'size' => 60, 'sizes' => []],
	'h1_typography_font_size_mobile' => ['unit' => 'px', 'size' => 40, 'sizes' => []],
	'h2_typography_typography' => 'custom',
	'h2_typography_font_size' => ['unit' => 'px', 'size' => 42, 'sizes' => []],
	'h2_typography_font_size_mobile' => ['unit' => 'px', 'size' => 32, 'sizes' => []],
	'h3_typography_typography' => 'custom',
	'h3_typography_font_size' => ['unit' => 'px', 'size' => 24, 'sizes' => []],
	'button_text_color' => '#FFFFFF',
	'button_border_radius' => ['unit' => 'px', 'top' => '999', 'right' => '999', 'bottom' => '999', 'left' => '999', 'isLinked' => true],
	'button_padding' => ['unit' => 'px', 'top' => '14', 'right' => '28', 'bottom' => '14', 'left' => '28', 'isLinked' => false],
	'container_width' => ['unit' => 'px', 'size' => 1120, 'sizes' => []],
	'site_name' => $s['siteName'],
]));
$log('Site Settings (colors, fonts) updated');

// ---------------------------------------------------------------- Element builders
function eid(): string { return substr(md5(uniqid('', true) . mt_rand()), 0, 7); }
function px($t, $r = null, $b = null, $l = null): array {
	return ['unit' => 'px', 'top' => (string)$t, 'right' => (string)($r ?? $t), 'bottom' => (string)($b ?? $t), 'left' => (string)($l ?? $r ?? $t), 'isLinked' => false];
}
function w(string $type, array $settings): array {
	return ['id' => eid(), 'elType' => 'widget', 'widgetType' => $type, 'settings' => $settings, 'elements' => []];
}
function box(array $settings, array $elements, bool $inner = true): array {
	// Inner containers use "full" content width so their own width (e.g. 31% cards) applies.
	if ($inner) $settings += ['content_width' => 'full'];
	return ['id' => eid(), 'elType' => 'container', 'isInner' => $inner, 'settings' => $settings, 'elements' => $elements];
}

const BG = ['light' => '#FBFAF7', 'sand' => '#F1E9DD', 'sage' => '#E3EADF'];
const PAD = ['compact' => 40, 'normal' => 88, 'roomy' => 136];

/** Top-level section with the block's background + spacing options. */
function section(array $b, array $elements, array $extra = []): array {
	$pad = PAD[$b['spacing'] ?? 'normal'] ?? 88;
	return box(array_merge([
		'content_width' => 'boxed',
		'flex_direction' => 'column',
		'flex_gap' => ['unit' => 'px', 'size' => 24, 'column' => '24', 'row' => '24'],
		'padding' => px($pad, 20, $pad, 20),
		'background_background' => 'classic',
		'background_color' => BG[$b['background'] ?? 'light'] ?? BG['light'],
	], $extra), $elements, false);
}
function heading(string $text, string $tag = 'h2', string $align = 'left', array $extra = []): array {
	return w('heading', array_merge(['title' => $text, 'header_size' => $tag, 'align' => $align, '__globals__' => ['title_color' => 'globals/colors?id=text']], $extra));
}
function text(string $html, string $align = 'left', array $extra = []): array {
	return w('text-editor', array_merge(['editor' => $html, 'align' => $align, '__globals__' => ['text_color' => 'globals/colors?id=text', 'typography_typography' => 'globals/typography?id=text']], $extra));
}
function button(string $label, string $url, string $align = 'left', bool $light = false): array {
	$g = $light
		? ['button_text_color' => 'globals/colors?id=primary', 'typography_typography' => 'globals/typography?id=accent']
		: ['background_color' => 'globals/colors?id=primary', 'typography_typography' => 'globals/typography?id=accent'];
	$st = ['text' => $label, 'link' => ['url' => $url, 'is_external' => '', 'nofollow' => ''], 'align' => $align, 'border_radius' => px(999), 'text_padding' => px(14, 28), '__globals__' => $g];
	if ($light) $st['background_color'] = '#FFFFFF';
	return w('button', $st);
}
function card(array $elements, array $extra = []): array {
	return box(array_merge([
		'flex_direction' => 'column',
		'width' => ['unit' => '%', 'size' => 31],
		'width_mobile' => ['unit' => '%', 'size' => 100],
		'background_background' => 'classic',
		'background_color' => '#FFFFFF',
		'border_radius' => px(18),
		'box_shadow_box_shadow_type' => 'yes',
		'box_shadow_box_shadow' => ['horizontal' => 0, 'vertical' => 10, 'blur' => 30, 'spread' => 0, 'color' => 'rgba(47,52,48,0.07)'],
		'padding' => px(0),
		'flex_gap' => ['unit' => 'px', 'size' => 8, 'column' => '8', 'row' => '8'],
	], $extra), $elements);
}
function paras(array $lines): string { return implode('', array_map(fn($l) => '<p>' . esc_html($l) . '</p>', $lines)); }
function bullets(array $lines): string { return '<ul>' . implode('', array_map(fn($l) => '<li>' . esc_html($l) . '</li>', $lines)) . '</ul>'; }

function block_elements(array $b, array $seed): array {
	switch ($b['type']) {
		case 'hero':
			$img = massage_image($b['image']);
			return section($b + ['spacing' => 'roomy'], [
				heading($b['heading'], 'h1'),
				text('<p>' . esc_html($b['subheading']) . '</p>', 'left', ['typography_font_size' => ['unit' => 'px', 'size' => 19]]),
				button($b['ctaLabel'], $b['ctaLink']),
			], [
				'min_height' => ['unit' => 'vh', 'size' => 75],
				'flex_justify_content' => 'center',
				'background_image' => $img,
				'background_position' => 'center center',
				'background_size' => 'cover',
				'background_overlay_background' => 'gradient',
				'background_overlay_color' => 'rgba(251,250,247,0.92)',
				'background_overlay_color_b' => 'rgba(251,250,247,0)',
				'background_overlay_gradient_angle' => ['unit' => 'deg', 'size' => 90],
				'background_overlay_color_b_stop' => ['unit' => '%', 'size' => 80],
				'boxed_width' => ['unit' => 'px', 'size' => 1120],
			]);
		case 'textSection':
			$textCol = box(['flex_direction' => 'column', 'width' => ['unit' => '%', 'size' => empty($b['image']) ? 100 : 50], 'width_mobile' => ['unit' => '%', 'size' => 100]], [
				heading($b['heading']),
				text(($b['bodyStyle'] ?? '') === 'list' ? bullets($b['body']) : paras($b['body'])),
			]);
			$cols = [$textCol];
			if (!empty($b['image'])) {
				$imgCol = box(['flex_direction' => 'column', 'width' => ['unit' => '%', 'size' => 50], 'width_mobile' => ['unit' => '%', 'size' => 100]], [
					w('image', ['image' => massage_image($b['image']), 'image_size' => 'large', 'width' => ['unit' => '%', 'size' => 100], 'image_border_radius' => px(18)]),
				]);
				$cols = ($b['imageSide'] ?? 'right') === 'left' ? [$imgCol, $textCol] : [$textCol, $imgCol];
			}
			return section($b, $cols, ['flex_direction' => 'row', 'flex_direction_mobile' => 'column', 'flex_align_items' => 'center', 'flex_gap' => ['unit' => 'px', 'size' => 56, 'column' => '56', 'row' => '32']]);
		case 'servicesGrid':
			$cards = [];
			foreach ($b['services'] as $i) {
				$svc = $seed['services'][$i];
				$cards[] = card([
					w('image', ['image' => massage_image($svc['image']), 'image_size' => 'medium_large', 'width' => ['unit' => '%', 'size' => 100], 'image_border_radius' => px(18, 18, 0, 0)]),
					box(['flex_direction' => 'column', 'padding' => px(20, 24, 24, 24), 'flex_gap' => ['unit' => 'px', 'size' => 8, 'column' => '8', 'row' => '8']], [
						heading($svc['name'], 'h3'),
						text('<p>' . esc_html($svc['description']) . '</p>', 'left', ['__globals__' => ['text_color' => 'globals/colors?id=muted', 'typography_typography' => 'globals/typography?id=text']]),
						text('<p><span>' . esc_html($svc['duration']) . '</span> · <strong>' . esc_html($svc['price']) . '</strong></p>'),
					]),
				]);
			}
			return section($b, [
				heading($b['heading'], 'h2', 'center'),
				text('<p>' . esc_html($b['intro'] ?? '') . '</p>', 'center'),
				box(['flex_direction' => 'row', 'flex_wrap' => 'wrap', 'flex_justify_content' => 'space-between', 'flex_gap' => ['unit' => 'px', 'size' => 24, 'column' => '24', 'row' => '24']], $cards),
			]);
		case 'testimonials':
			$cards = array_map(fn($t) => card([
				w('testimonial', ['testimonial_content' => $t['quote'], 'testimonial_name' => $t['author'], 'testimonial_alignment' => 'left']),
			], ['padding' => px(28)]), $seed['testimonials']);
			return section($b, [
				heading($b['heading'], 'h2', 'center'),
				box(['flex_direction' => 'row', 'flex_wrap' => 'wrap', 'flex_justify_content' => 'space-between', 'flex_gap' => ['unit' => 'px', 'size' => 24, 'column' => '24', 'row' => '24']], $cards),
			]);
		case 'ctaBanner':
			$bgColor = ($b['background'] ?? 'sage') === 'sand' ? 'accent' : 'primary';
			return section($b, [
				heading($b['heading'], 'h2', 'center', ['title_color' => '#FFFFFF', '__globals__' => ['typography_typography' => 'globals/typography?id=primary']]),
				text('<p>' . esc_html($b['text']) . '</p>', 'center', ['text_color' => '#FFFFFF', '__globals__' => ['typography_typography' => 'globals/typography?id=text']]),
				button($b['buttonLabel'], $b['buttonLink'], 'center', true),
			], ['flex_align_items' => 'center', '__globals__' => ['background_color' => "globals/colors?id=$bgColor"]]);
		case 'contact':
			// The Elementor Form widget is Pro-only, so the free version uses an HTML widget posting to Formspree.
			$form = '<form class="massage-form" method="POST" action="' . esc_url($b['formAction']) . '" style="display:grid;gap:14px;background:#fff;padding:28px;border-radius:18px;box-shadow:0 10px 30px rgba(47,52,48,.07)">'
				. '<label>Name<br><input name="name" required style="width:100%"></label>'
				. '<label>Email<br><input name="email" type="email" required style="width:100%"></label>'
				. '<label>Message<br><textarea name="message" rows="5" required style="width:100%"></textarea></label>'
				. '<button type="submit">Send message</button></form>';
			$details = box(['flex_direction' => 'column', 'width' => ['unit' => '%', 'size' => 42], 'width_mobile' => ['unit' => '%', 'size' => 100]], [
				text('<p><strong>Address</strong><br>' . esc_html($b['address']) . '</p><p><strong>Phone</strong><br><a href="tel:' . esc_attr(preg_replace('/[^\d+]/', '', $b['phone'])) . '">' . esc_html($b['phone']) . '</a></p><p><strong>Email</strong><br><a href="mailto:' . esc_attr($b['email']) . '">' . esc_html($b['email']) . '</a></p>'),
				heading('Hours', 'h3'),
				text(paras($b['hours'])),
				button('Book online', $b['bookingUrl']),
			]);
			$formCol = box(['flex_direction' => 'column', 'width' => ['unit' => '%', 'size' => 54], 'width_mobile' => ['unit' => '%', 'size' => 100]], [w('html', ['html' => $form])]);
			return section($b, [
				heading($b['heading']),
				box(['flex_direction' => 'row', 'flex_direction_mobile' => 'column', 'flex_justify_content' => 'space-between', 'flex_gap' => ['unit' => 'px', 'size' => 32, 'column' => '32', 'row' => '32']], [$details, $formCol]),
				w('google_maps', ['address' => $b['address'], 'zoom' => ['unit' => 'px', 'size' => 14], 'height' => ['unit' => 'px', 'size' => 340]]),
			]);
		case 'faq':
			return section($b, [
				heading($b['heading'], 'h2', 'center'),
				w('accordion', [
					'tabs' => array_map(fn($q) => ['_id' => eid(), 'tab_title' => $q['question'], 'tab_content' => '<p>' . esc_html($q['answer']) . '</p>'], $seed['faq']),
					'selected_active' => '',
					'border_width' => ['unit' => 'px', 'size' => 0],
					'title_background' => '#FFFFFF',
					'content_background_color' => '#FFFFFF',
					'_element_width' => 'initial',
					'_element_custom_width' => ['unit' => 'px', 'size' => 736],
					'_flex_align_self' => 'center',
					'__globals__' => ['title_color' => 'globals/colors?id=text', 'tab_active_color' => 'globals/colors?id=primary', 'title_typography_typography' => 'globals/typography?id=accent'],
				]),
			]);
	}
	return [];
}

// ---------------------------------------------------------------- Pages
foreach (['sample-page', 'privacy-policy'] as $slug) {
	if ($p = get_page_by_path($slug)) wp_delete_post($p->ID, true);
}
if ($hello = get_page_by_path('hello-world', OBJECT, 'post')) wp_delete_post($hello->ID, true);

$ids = [];
foreach ($seed['pages'] as $i => $page) {
	$data = array_map(fn($b) => block_elements($b, $seed), $page['blocks']);
	$existing = get_page_by_path($page['slug']);
	$postarr = [
		'ID' => $existing ? $existing->ID : 0,
		'post_type' => 'page',
		'post_status' => 'publish',
		'post_title' => $page['title'],
		'post_name' => $page['slug'],
		'menu_order' => $i,
		'post_content' => '',
	];
	$id = wp_insert_post(wp_slash($postarr), true);
	if (is_wp_error($id)) throw new Exception($id->get_error_message());
	update_post_meta($id, '_wp_page_template', 'elementor_header_footer');
	update_post_meta($id, '_elementor_edit_mode', 'builder');
	update_post_meta($id, '_elementor_template_type', 'wp-page');
	update_post_meta($id, '_elementor_version', ELEMENTOR_VERSION);
	update_post_meta($id, '_elementor_page_settings', ['hide_title' => 'yes']);
	update_post_meta($id, '_elementor_data', wp_slash(wp_json_encode($data)));
	update_post_meta($id, '_yoast_wpseo_metadesc', $page['seoDescription']);
	$ids[$page['slug']] = $id;
}
$log('Pages: ' . implode(', ', array_keys($ids)));

update_option('show_on_front', 'page');
update_option('page_on_front', $ids['home']);

// ---------------------------------------------------------------- Menu
$menu = wp_get_nav_menu_object('Main menu');
if ($menu) wp_delete_nav_menu($menu->term_id);
$menuId = wp_create_nav_menu('Main menu');
foreach ($s['navLinks'] as $i => $link) {
	$slug = trim($link['url'], '/') ?: 'home';
	$args = ['menu-item-title' => $link['label'], 'menu-item-status' => 'publish', 'menu-item-position' => $i + 1];
	$args += isset($ids[$slug])
		? ['menu-item-object' => 'page', 'menu-item-object-id' => $ids[$slug], 'menu-item-type' => 'post_type']
		: ['menu-item-url' => home_url($link['url']), 'menu-item-type' => 'custom'];
	wp_update_nav_menu_item($menuId, 0, $args);
}
$locations = get_theme_mod('nav_menu_locations', []);
$locations['menu-1'] = $menuId;
set_theme_mod('nav_menu_locations', $locations);

// Regenerate Elementor's CSS files for the kit and every page we wrote.
wp_mkdir_p(wp_upload_dir()['basedir'] . '/elementor/css');
foreach (array_merge([$kit->get_id()], array_values($ids)) as $postId) {
	delete_post_meta($postId, '_elementor_element_cache'); // cached widget HTML from a previous run
	delete_post_meta($postId, '_elementor_css');
	\Elementor\Core\Files\CSS\Post::create($postId)->update();
}
flush_rewrite_rules();
$log('Done. Log in at /wp-admin (admin / password) and click "Edit with Elementor" on any page.');

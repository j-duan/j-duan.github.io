window.addEventListener("DOMContentLoaded", () => {
	const tabList = document.querySelector('[role="tablist"]');

	//console.log(tabList);

	if (tabList != null) {
		const tabs = document.querySelectorAll('[role="tab"]');

		// Add a click event handler to each tab
		tabs.forEach((tab) => {
			tab.addEventListener("click", changeTabs);
		});

		// Enable arrow navigation between tabs in the tab list
		let tabFocus = 0;

		tabList.addEventListener("keydown", (e) => {
			if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
				tabs[tabFocus].setAttribute("tabindex", -1);

				if (e.key === "ArrowRight") {
					tabFocus++;

					// If we're at the end, go to the start
					if (tabFocus >= tabs.length) {
						tabFocus = 0;
					}
				} else if (e.key === "ArrowLeft") {
					tabFocus--;

					// If we're at the start, move to the end
					if (tabFocus < 0) {
						tabFocus = tabs.length - 1;
					}
				}

				tabs[tabFocus].setAttribute("tabindex", 0);
				tabs[tabFocus].focus();
			}
		});
	}
});

function changeTabs(e) {
	const target = e.target;
	const parent = target.parentNode;
	const grandparent = parent.parentNode;
	const greatgrandparent = grandparent.parentNode;

	// Remove all current selected tabs
	grandparent
		.querySelectorAll('[aria-selected="true"]')
		.forEach((t) => t.setAttribute("aria-selected", false));

	// Set this tab as selected
	target.setAttribute("aria-selected", true);

	// Hide all tab panels
	greatgrandparent
		.querySelectorAll('[role="tabpanel"]')
		.forEach((p) => p.setAttribute("hidden", true));

	// Show the selected panel
	greatgrandparent.parentNode
		.querySelector(`#${target.getAttribute("aria-controls")}`)
		.removeAttribute("hidden");
}

$(document).ready(function() {
	"use strict";

	var stickyNavWideSelector = ".sticky-nav.wide";

	$(".banner-block a.cta.in-page").on("click tap", function(e) {
		var $this = $(this);
		var destinationId = $this.attr("href").substr(1).replace("d.en.", "");
		e.preventDefault();

		var anchorScrollOffset = 10;

		if ($this.closest(".sticky-nav").hasClass("wide")) {
			anchorScrollOffset += $(stickyNavWideSelector).height() + 9;
		} else {
			$(".sticky-nav.narrow button").attr("aria-expanded", false);
			$this.closest("ul").prop("hidden", true);
		}

		const targetElement = document.getElementById("d.en." + destinationId);
		targetElement.focus({ preventScroll: true });

		if ($(targetElement).hasClass("banner-bg")) anchorScrollOffset = 0;

		$("html, body").animate({
			scrollTop: $("#d\\.en\\." + destinationId).offset().top - anchorScrollOffset
		}, 500, function() {});
	});
});
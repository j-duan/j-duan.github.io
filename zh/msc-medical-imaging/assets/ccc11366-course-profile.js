var ua = navigator.userAgent;
var firefox41Plus = false;
var kisWidgetScreenResizerTimer;

if (ua.indexOf("Firefox") > 0) {
	var firefoxVersion = parseFloat(ua.slice(ua.indexOf("Firefox") + 8));

	if (firefoxVersion >= 41) {
		firefox41Plus = true;
	}
}

$(document).ready(function() {
	"use strict";
/*
	$("a[href^='http://www.regulations']").addClass("open-unit-details").attr("role", "button").attr("data-unitpath", "/CourseUnitPublishing/CourseUnitDataFiles/BIOL/029221BIOL316812023-08-011V12.xml");

	$("a[href^='/CourseUnitPublishing/CourseUnitDataFiles/']").addClass("open-unit-details").attr("role", "button").attr("data-unitpath", "/CourseUnitPublishing/CourseUnitDataFiles/BIOL/029221BIOL316812023-08-011V12.xml");

	$("a[role='button']").on("keydown", function(event) {
		if (event.key === " " || event.code === "Space" || event.which === 32) {
			event.preventDefault();
			$(this).trigger("click");
		}
	});

	$("a.open-unit-details").on("click", function(event) {
		event.preventDefault();
		//console.log("Regs link clicked");
	})
*/
	if ($("#course-profile .video").length > 0) {
		$.getScript("https://content.jwplatform.com/libraries/GAxgn6Z5.js", function() {
			var youtubeImage = new Image();

			youtubeImage.onload = function () {
				// The user can access YouTube
				initialiseCourseVideos(true);
			};

			youtubeImage.onerror = function () {
				// The user can't access YouTube
				initialiseCourseVideos(false);
			};

			var d = new Date();
			//youtubeImage.src = "https://www.youtube.com/favicon.ico?ms=" + d.getTime();
			youtubeImage.src = "https://www.youtube-nocookie.com/favicon.ico?ms=" + d.getTime();
		});
	}

	$("table.chart").each(function() {
	    var chart;
		var chartDisplayType = $(this).attr("data-displaytype");
		var chartUnits = $(this).attr("data-units");
		var chartTableId = $(this).attr("id");
		var chartDivId = chartTableId.replace("table", "div");

		if (chartDisplayType === "pie") {
			chart = new Highcharts.Chart({
				colors: ["#6B2C91", "#F27820", "#DD322D", "#009448", "#396FB5", "#D23894", "#4D4D4D", "#B2912F"],
				chart: {
					renderTo: chartDivId,
					marginTop: 10,
					spacing: [0, 0, 0, 0],
					backgroundColor: "#F2F2F2",
					plotBackgroundColor: null,
					plotBorderWidth: null,
					plotShadow: false,
					style: {
						fontFamily: '"Open Sans", Sans-Serif'
					}
				},
				title: {
					text: false,
					style: {
						fontFamily: '"Open Sans", Sans-Serif',
						color: '#333',
						fontSize: '18px',
						'background-color': "#E6E6E6"
					}
				},
				legend: {
					layout: "vertical",
					borderWidth: 0,
					itemMarginBottom: 5,
					maxHeight: 180,
					labelFormatter: function() {
						return wordwrap(this.name, 28, "<br />");
					},
					itemStyle: {
						color: '#333',
						fontSize: '15px',
						fontWeight: 400
					}
				},
				credits: {
					enabled: false
				},
				tooltip: {
					formatter: function() {
						return wordwrap(this.key, 28, "<br />") + '<br />' + this.y + chartUnits;
					}
				},
				plotOptions: {
					pie: {
						allowPointSelect: true,
						cursor: 'pointer',
						dataLabels: {
							enabled: false,
							color: "#000",
							connectorColor: "#000",
							style: {
								fontSize: "16px"
							}
						},
						point: {
							events: {
								legendItemClick: function () {
									this.select();
									chart.tooltip.refresh(this);
									return false;
								}
							}
						},
						showInLegend: true
					}
				},
				series: [{
					type: 'pie',
					data: getChartData(chartTableId)
				}]
			});
		}
	});

	$("a.show-all-units").on("click", function(event) {
		$(this).closest("tfoot").hide().closest("table").find("tbody tr.hide-default").show().find("a").each(function() {
			var currentHref = $(this).attr("href");
			var newHref = currentHref.replace("&unitYear", "&expandUnitYear=yes&unitYear");
			$(this).attr("href", newHref);
		});

		event.preventDefault();
	});

	$(".how-to-apply a").each(function() {
		var el = jQuery(this);
		var href = (typeof(el.attr("href")) != "undefined") ? el.attr("href") : "";

		if (href.match(/www.ucas.com/i)) {
			$(this).addClass("UCASLink");
		}
	});

	$(".sticky-nav a:not(.off-page), a.smooth-scroll").on("click tap", function(e) {
		var $this = $(this);
		//var destinationId = $this.attr("href").substr(1).replace("d.en.", "");
		var destinationId = $this.attr("href").substr(1);
		e.preventDefault();
		//console.log(destinationId);

		var anchorScrollOffset = 70;

		const targetElement = document.getElementById(destinationId);
		const targetElementType = targetElement.tagName;
		//console.log(targetElementType);

		if (targetElementType == "SECTION") {
			//anchorScrollOffset = 80;
			anchorScrollOffset = 62;
		}
/*
		targetElement.focus({ preventScroll: true });

		if ($(targetElement).hasClass("banner-bg")) anchorScrollOffset = 0;
*/
		$("html, body").animate({
			//scrollTop: $("#d\\.en\\." + destinationId).offset().top - anchorScrollOffset
			scrollTop: $("#" + destinationId).offset().top - anchorScrollOffset
		}, 500, function() {});
	});

	// Other entry requirements <select> field
	$("#other-entry-requirements").on("change", function() {
		$(".other-entry-requirements-field").hide();
		$("#" + $(this).val()).show();
	});

	let courseUnitDetailsDialog = document.querySelector("#course-unit-details-dialog");

	$(".open-unit-details").on("click", function() {
		let $this = $(this);
		//let unitCode = $this.data("unitcode");
		let unitPath = $this.data("unitpath");
		//console.log(unitCode);

		// Try to load the course unit details into the modal. If successful, we will open the modal.
		//$("#course-unit-details-dialog-content")

		$("#course-unit-details-dialog-content").html("<p>Course unit details loading...</p>");
		courseUnitDetailsDialog.showModal();

		$.ajax("../../unit/?unitpath=" + unitPath)
		.done(function(result) {
			//alert( "success" );
			//console.log("Course unit " + unitCode + " loaded");
			document.getElementById("course-unit-details-dialog-content").scrollTo(0, 0);
			$("#course-unit-details-dialog-content").html(result);
			//courseUnitDetailsDialog.showModal();

			const scrollY = document.documentElement.style.getPropertyValue("--scroll-y");
			//console.log("scrollY = " + scrollY);
			const body = document.body;
			body.style.position = "fixed";
			body.style.top = `-${scrollY}`;
		})
		.fail(function() {
			//alert( "error" );
			//console.log("Course unit " + unitCode + " not loaded");
		});
	});

	$("#course-unit-details-close").on("click", function() {
		closeCourseUnitDetailsDialog();
	});

	function onClick(event) {
		if (event.target === courseUnitDetailsDialog) closeCourseUnitDetailsDialog();
	}

	function closeCourseUnitDetailsDialog() {
		const body = document.body;
		const scrollY = body.style.top;
		body.style.position = "";
		body.style.top = "";
		window.scrollTo(0, parseInt(scrollY || "0") * -1);
		courseUnitDetailsDialog.close();
	}

	courseUnitDetailsDialog.addEventListener("click", onClick);

	window.addEventListener("scroll", () => {
		document.documentElement.style.setProperty("--scroll-y", `${window.scrollY}px`);
	});
});

let stickyNavWideNav = document.querySelector(".sticky-nav.wide nav");

//window.addEventListener("resize", handleResize);
stickyNavWideNav.addEventListener("scroll", function (event) {
	handleResize();
	//console.log("scrolling", event.target);
/*
	if (event.target.id === 'idOfUl') { // or any other filtering condition        
		//console.log('scrolling', event.target);
		}
*/
}, true /*Capture event*/);


$(window).on("load", function() {
	"use strict";

	document.documentElement.style.setProperty("--scroll-y", `${window.scrollY}px`);

	if ($(".kis-widget").length == 1) {
		kisWidgetWidth();

		$(window).on("resize", function() {
			clearTimeout(kisWidgetScreenResizerTimer);

			kisWidgetScreenResizerTimer = setTimeout(function() {
				kisWidgetWidth();
			}, 500);
		});
	}
});

function kisWidgetWidth() {
	"use strict";

	var kisWidget = $(".kis-widget");
	var kisWidgetWidth = kisWidget.width();

	if (kisWidgetWidth >= 450) {
		kisWidget.removeClass("vertical").addClass("horizontal");
	} else {
		kisWidget.removeClass("horizontal").addClass("vertical");
	}
}

function getChartData(elementId) {
	"use strict";

	var chartData = [];
	$("#" + elementId + " tbody tr").each(function() {
		chartData.push([$("th", this).text(), parseInt($("td", this).text())]);
	});

	return chartData;
}

function initialiseCourseVideos(youtubeAccess) {
	"use strict";

	$(".video.playlist").each(function() {
		var $this = $(this);
		$this.find(".loading").show();
		var playlistId = $this.attr("id");
		var playlistContainsUniversityVideo = false;
		var primaryVideoType = "html5";
		var playlistArray = window[playlistId];
		var playlistLength = playlistArray.length;
		var filteredPlaylistArray = [];

		for (var i = 0; i < playlistLength; i++) {
			if (youtubeAccess === true && playlistArray[i].youtubeId !== "") {
				playlistArray[i].file = "https://www.youtube.com/watch?v=" + playlistArray[i].youtubeId;
				filteredPlaylistArray.push(playlistArray[i]);
			} else if (playlistArray[i].vpUrl !== "") {
				playlistArray[i].file = playlistArray[i].vpUrl;
				filteredPlaylistArray.push(playlistArray[i]);
				playlistContainsUniversityVideo = true;
			}
		}

		var filteredPlaylistLength = filteredPlaylistArray.length;

		if (filteredPlaylistLength > 0) {
			$this.parent(".video-container").parent(".media-container").addClass("has-video");

			if (filteredPlaylistLength == 1 && filteredPlaylistArray[0].file.indexOf("youtube") !== -1) {
				$this.replaceWith("<iframe src=\"https://www.youtube-nocookie.com/embed/" + filteredPlaylistArray[0].youtubeId + "\" frameborder=\"0\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture\" title=\"Video: " + filteredPlaylistArray[0].title.replace(/"/g, "&quot;") + "\" allowfullscreen></iframe>");
			} else {
				if (firefox41Plus && playlistContainsUniversityVideo) {
					primaryVideoType = "flash";
				}

				var jwPlayerInstance = jwplayer(this).setup({
					playlist: filteredPlaylistArray,
					width: "100%",
					aspectratio: "16:9",
					preload: "metadata",
					sharing: {
						heading: "Share video"
					}
				});

				/* Accessibility fixes for JW Player elements with repeated IDs */
				jwPlayerInstance.on("ready", function() {
					var $container = $("#" + playlistId);

					var $shortcutTooltipsExplanationId = $container.attr("aria-describedby");
					$container.attr("aria-describedby", $shortcutTooltipsExplanationId + "-" + playlistId);
					$container.find("#jw-shortcuts-tooltip-explanation").attr("id", $shortcutTooltipsExplanationId + "-" + playlistId);

					var $submenuButtonSettings = $container.find(".jw-settings-submenu-button.jw-icon-settings");
					var $submenuButtonSettingsAriaControls = $submenuButtonSettings.attr("aria-controls");
					$submenuButtonSettings.attr("aria-controls", $submenuButtonSettingsAriaControls + "-" + playlistId);
					$container.find("#" + $submenuButtonSettingsAriaControls).attr("id", $submenuButtonSettingsAriaControls + "-" + playlistId);

					var $submenuButtonCaptions = $container.find(".jw-settings-submenu-button.jw-icon-cc");
					var $submenuButtonCaptionsAriaControls = $submenuButtonCaptions.attr("aria-controls");
					$submenuButtonCaptions.attr("aria-controls", $submenuButtonCaptionsAriaControls + "-" + playlistId);
					$container.find(".jw-submenu-captions").attr("aria-controls", $submenuButtonCaptionsAriaControls + "-" + playlistId);
					$container.find("#" + $submenuButtonCaptionsAriaControls).attr("id", $submenuButtonCaptionsAriaControls + "-" + playlistId);

					$container.find("#jw-settings-submenu-captionsSettings").attr("id", "jw-settings-submenu-captionsSettings-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-color']").attr("aria-controls", "jw-settings-submenu-color-" + playlistId);
					$container.find("#jw-settings-submenu-color").attr("id", "jw-settings-submenu-color-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-fontOpacity']").attr("aria-controls", "jw-settings-submenu-fontOpacity-" + playlistId);
					$container.find("#jw-settings-submenu-fontOpacity").attr("id", "jw-settings-submenu-fontOpacity-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-userFontScale']").attr("aria-controls", "jw-settings-submenu-userFontScale-" + playlistId);
					$container.find("#jw-settings-submenu-userFontScale").attr("id", "jw-settings-submenu-userFontScale-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-fontFamily']").attr("aria-controls", "jw-settings-submenu-fontFamily-" + playlistId);
					$container.find("#jw-settings-submenu-fontFamily").attr("id", "jw-settings-submenu-fontFamily-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-edgeStyle']").attr("aria-controls", "jw-settings-submenu-edgeStyle-" + playlistId);
					$container.find("#jw-settings-submenu-edgeStyle").attr("id", "jw-settings-submenu-edgeStyle-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-backgroundColor']").attr("aria-controls", "jw-settings-submenu-backgroundColor-" + playlistId);
					$container.find("#jw-settings-submenu-backgroundColor").attr("id", "jw-settings-submenu-backgroundColor-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-backgroundOpacity']").attr("aria-controls", "jw-settings-submenu-backgroundOpacity-" + playlistId);
					$container.find("#jw-settings-submenu-backgroundOpacity").attr("id", "jw-settings-submenu-backgroundOpacity-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-windowColor']").attr("aria-controls", "jw-settings-submenu-windowColor-" + playlistId);
					$container.find("#jw-settings-submenu-windowColor").attr("id", "jw-settings-submenu-windowColor-" + playlistId);

					$container.find("button[aria-controls='jw-settings-submenu-windowOpacity']").attr("aria-controls", "jw-settings-submenu-windowOpacity-" + playlistId);
					$container.find("#jw-settings-submenu-windowOpacity").attr("id", "jw-settings-submenu-windowOpacity-" + playlistId);
				});

				jwPlayerInstance.on("playlistItem", function(playlistItem) {
					var playlistItemMediaContainer = $("#" + playlistId + "MediaContainer");
					playlistItemMediaContainer.find(".video-description").text(playlistItem.item.title);

					if (playlistItem.item.file.indexOf("youtube") === -1) {
						playlistItemMediaContainer.find(".jwplayer").removeClass("youtube");
					} else {
						playlistItemMediaContainer.find(".jwplayer").addClass("youtube");
					}
				});
			}
		} else {
			// After removing any YouTube videos for users who can't access YouTube, if there are no videos left in the playlist, we need to remove the video player container.

			if ($this.parent(".video-container").parent(".video-container-outer").length) {
				$this.parent(".video-container").parent(".video-container-outer").remove();
			} else {
				$this.parent(".video-container").remove();
			}
		}
	});
}

function wordwrap(str, intWidth, strBreak, cut) {
	"use strict";
	//  http://locutus.io/php/wordwrap/

	var m = ((arguments.length >= 2) ? arguments[1] : 75);
	var b = ((arguments.length >= 3) ? arguments[2] : '\n');
	var c = ((arguments.length >= 4) ? arguments[3] : false);

	var i, j, l, s, r;

	str += '';

	if (m < 1) {
		return str;
	}

	for (i = -1, l = (r = str.split(/\r\n|\n|\r/)).length; ++i < l; r[i] += s) {
		// @todo: Split this up over many more lines and more semantic variable names
		// so it becomes readable
		for (s = r[i], r[i] = '';
		s.length > m;
		r[i] += s.slice(0, j) + ((s = s.slice(j)).length ? b : '')) {
			j = c === 2 || (j = s.slice(0, m + 1).match(/\S*(\s)?$/))[1] ? m : j.input.length - j[0].length || c === true && m || j.input.length + (j = s.slice(m).match(/^\S*/))[0].length;
		}
	}

	return r.join('\n');
}
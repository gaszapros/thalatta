

$(document).ready(function () {
    //Owl
    $('.hero-slider').owlCarousel({
        loop: true,
        margin: 0,
        items: 1,
        dots: false,
        navText: ['PREV', 'NEXT'],
        smartSpeed: 1000,
        autoplay: true,
        autoplayTimeout: 7000,
        responsive: {
            0: {
                nav: false,
            },
            768: {
                nav: true,
            }
        }
    })

    $('#projects-slider').owlCarousel({
        loop: true,
        nav: false,
        items: 2,
        dots: true,
        smartSpeed: 600,
        center: true,
        autoplay: true,
        autoplayTimeout: 4000,
        responsive: {
            0: {
                items: 1
            },
            768: {
                items: 2,
                margin: 8,
            }
        }
    })

    $('.reviews-slider').owlCarousel({
        loop: true,
        nav: false,
        dots: true,
        smartSpeed: 900,
        items: 1,
        margin: 24,
        autoplay: true,
        autoplayTimeout: 4000,
    })

    function fineHover() {
        return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    }

    $(".team-member").on("click", function (event) {
        if (fineHover()) {
            return;
        }
        if ($(event.target).closest("a, button").length) {
            return;
        }
        var card = $(this);
        var open = card.hasClass("is-open");
        $(".team-member.is-open").not(card).removeClass("is-open").attr("aria-expanded", "false");
        card.toggleClass("is-open", !open).attr("aria-expanded", open ? "false" : "true");
    });
});

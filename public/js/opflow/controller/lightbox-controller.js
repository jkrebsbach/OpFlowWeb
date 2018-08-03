/**
 * /index.html page.
 */
define(['jquery',
    'handlebars',
    'text!opflow/view/partials/lightbox-template.html'], function ($, hbr, lightboxTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        /**
         * Register event handlers
         */
        var compiledLightbox = hbr.compile(lightboxTemplate);
        //$('#lightbox-modal-container').html(compiledLightbox({}));
        $('body').append(compiledLightbox({}));

        $(document).on('click', '.lightbox-ref', function(e) {
            e.preventDefault();
            showLightbox($(this));
        });
    };

        var showLightbox = function(anchor) {
            var imageBytes = anchor.attr('src');

            $('#lightbox-modal').modal('show');
            $('#lightbox-image').attr('src', imageBytes);
        }

    // Initialize the page.
    init();

    // Public API
    return { };
});
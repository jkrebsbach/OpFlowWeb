/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/cards',
    'text!opflow/view/card-edit-review/list.html'],
    function ($, hbr, moment, datepicker, card, listTemplate) {

        var compiledListTemplate = hbr.compile(listTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            getCardEditFeedback();

        };

        var getCardEditFeedback = function() {
            card.getEditFeedback(
                function(data) {
                    
                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(data));
                }
            );
        };


        // Initialize the page.
        init();

        // Public API
        return {};
    });
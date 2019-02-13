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

            $('#search-list-target').on('click', '.accept-edit-item', acceptEditItem);
            $('#search-list-target').on('click', '.reject-edit-item', rejectEditItem);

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

        /**
         * Confirm a feedback.
         * @param e
         */
        var acceptEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $editRow = $this.closest('tr');

            var proceed = confirm('Accept this request?');
            if (!proceed)
                return;

            confirmEdit($editRow, true);
        };

        /**
         * Reject a feedback.
         * @param e
         */
        var rejectEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $editRow = $this.closest('tr');
            
            var proceed = confirm('Reject this request?');
            if (!proceed)
                return;

            confirmEdit($editRow, false);
        };

        /**
         * Allow administrators to confirm a feedback request.
         * @param e
         */
        var confirmEdit = function ($editRow, response) {

            var feedbackId = $editRow.data('item-id');
            $editRow.addClass('hidden');

            card.confirmFeedback(feedbackId, response, function (data) {
                // No action
            });
        };


        // Initialize the page.
        init();

        // Public API
        return {};
    });
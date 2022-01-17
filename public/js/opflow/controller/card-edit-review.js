/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/cards',
    'opflow/model/specialty',
    'opflow/model/users',
    'text!opflow/view/card-edit-review/app-content-header.html',
    'text!opflow/view/card-edit-review/list.html'],
    function ($, hbr, moment, datepicker, card, specialties, users, headerTemplate, listTemplate) {
        
        var compiledHeader = hbr.compile(headerTemplate);
        var compiledListTemplate = hbr.compile(listTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            $('#search-list-target').on('click', '.accept-edit-item', acceptEditItem);
            $('#search-list-target').on('click', '.reject-edit-item', rejectEditItem);

            $('#content-app-heading').on('change', '.specialty-select', updateSpecialty);
            $('#content-app-heading').on('change', '.surgeon-select', updateSurgeon);

            $('#content-app-heading').on('click', '#searchButton', getCardEditFeedback);
            $('#content-app-heading').on('click', '#clearButton', clearFilters);

            refreshPage();
        };

        var refreshPage = function() {
            getCardEditFeedback();

            specialties.get(function(specialties) {
                $('#content-app-heading').html(compiledHeader(specialties));
                
                $('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });
            });
        };

        var updateSpecialty = function() {
            var $surgeonSelect = $('.surgeon-select');
            $('.surgeon-select').empty();
            
            var specialtyId = $('.specialty-select').val();
            if (specialtyId == '') {
                $surgeonSelect.append('<option value="">Select specialty...</option>');
                $('.card-select').empty();
                return;
            }

            users.searchUsersByOption(null, null, specialtyId, function(users) {
                $surgeonSelect.append('<option value="">Select...</option>');
                
                $.each(users, function() {
                    $surgeonSelect.append('<option value="' + this.UserID + '">' + 
                        this.LastName + ', ' + this.FirstName + '</option>');
                });

                updateSurgeon();
            });
        };

        var updateSurgeon = function() {
            var $cardSelect = $('.card-select');
            $cardSelect.empty();
            
            var surgeonId = $('.surgeon-select').val();
            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon...</option>');
                return;
            }
            
            card.search(null, surgeonId, null, null, function(cards) {
                $cardSelect.append('<option value="">Select...</option>');
                
                $.each(cards, function() {
                    $cardSelect.append('<option value="' + this.CardID + '">' +  this.CardDescription + '</option>');
                });
            });
        };
        
        var clearFilters = function() {
            $('.specialty-select').val('');
            $('.surgeon-select').val('');
            $('.card-select').val('');
            $('.search-begin').val('');
            $('.search-end').val('');

            updateSpecialty();
            updateSurgeon();
        };

        var getCardEditFeedback = function() {
            var specialtyId = $('.specialty-select').val();
            var userId = $('.surgeon-select').val();
            var cardId = $('.card-select').val();
            var beginDate = $('.search-begin').val();
            var endDate = $('.search-end').val();

            card.getEditFeedback(
                specialtyId, userId, cardId, beginDate, endDate,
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
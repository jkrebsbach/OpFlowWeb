/**
 * /stepadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/cards',
    'text!opflow/view/procedure-group-admin/app-content-header.html',
    'text!opflow/view/procedure-group-admin/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, cards, headerTemplate, listTemplate) {

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        var compiledListTemplate = hbr.compile(listTemplate);

        var cardCategories = null;
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('#filter-content').on('click', '#filter-btn', showProcedureGroup);

            refreshPage();
        }

        var refreshPage = function () {
            $('#please-wait-modal').modal('show');

            cards.getCardCategoryDetails(function (data) {
                $('#please-wait-modal').modal('hide');

                cardCategories = data.CardCategories;

                $('#filter-content').html(compiledHeaderTemplate(data));
                $('#search-list-target').html(compiledListTemplate(data.CardCategories));


                $('#filter-content .select2').select2({ width: '400px' });
            });
        }

        /**
         * Allow administrators to edit a step.
         * @param e
         */
        var showProcedureGroup = function (e) {
            e.preventDefault();

            var cardCategoryId = $('#procedure-group').val();
            var specialtyId = $('#specialty').val();
            var cardId = $('#card').val();
            var surgeonId = $('#surgeon').val();

            $('#please-wait-modal').modal('show');
            cards.filterCardCategoryDetails(cardCategoryId, specialtyId, cardId, surgeonId, function (data) {
                $('#please-wait-modal').modal('hide');

                $('#search-list-target').html(compiledListTemplate(data));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });
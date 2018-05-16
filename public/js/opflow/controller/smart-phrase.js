/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/debrief',
    'text!opflow/view/smartphraseadmin/app-content-header.html',
    'text!opflow/view/smartphraseadmin/list.html'],
    function ($, hbr, moment, datepicker, debrief, template, listTemplate) {


        var categories = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('.action-buttons-table').on("click", '#new-smart-phrase-button', function () {
                showNewSmartPhraseModal();
            });

            $('#add-specialty-modal').on("click", '#save-smart-phrase-button', function () {
                saveNewSmartPhrase();
            });

            $('#content-app-heading').on("click", '#searchButton', function () {
                searchPhrases();
            });

            // Event handler to edit smart phrases items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            
            debrief.getSmartPhraseCategories(function (data) {

                categories = data;

                // Asynchronously load and compile the content-app-header template for this page.
                var compiledHeader = hbr.compile(template);
                var context = { Categories: categories };
                $('#content-app-heading').html(compiledHeader(context));

                searchPhrases();
            });


        }

        var searchPhrases = function () {
            var categoryId = $('.category-select').val();
            
            debrief.getSmartPhrases(categoryId,
                function (data) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    var context = {
                        Phrases: data,
                        Categories: categories,
                        Roles: APP_ROLES_NAMES
                    };

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    $.each($('.list-select'), function(index, select) {
                        $(select).val($(select).data('original-value'));
                    });
                }
            );
        }

        /**
         * Allow administrators to edit a specialty.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var smartPhraseId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the user interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var phrase = $editRow.find('.item-edit-phrase').val();
                    var categoryId = $editRow.find('.item-edit-category').val();
                    var roleId = $editRow.find('.item-edit-role').val();
                    debrief.editSmartPhrase(smartPhraseId, phrase, categoryId, roleId, function (data) {
                        searchPhrases();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var showNewSmartPhraseModal = function () {
            $('#new-smart-phrase-id').val('');
            $('#new-smart-phrase').val('');


            $('#add-smart-phrase-modal').modal('show');
        };

        var saveNewSmartPhrase = function () {
            var phrase = $('#new-smart-phrase').val();
            var categoryId = $('#new-category-id').val();
            var roleId = $('#new-role-id').val();

            if (phrase == '') {
                alert('Please provide a phrase');
                return;
            }

            debrief.newSmartPhrase(phrase, categoryId, roleId, function (data) {
                $('#add-smart-phrase-modal').modal('hide');

                // refresh user table as appropriate
                searchPhrases();
            });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });
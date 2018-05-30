/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/debrief',
    'text!opflow/view/smartphraseadmin/app-content-header.html',
    'text!opflow/view/smartphraseadmin/smart-phrase-modal.html',
    'text!opflow/view/smartphraseadmin/list.html'],
    function ($, hbr, moment, datepicker, debrief, template, modalTemplate, listTemplate) {

        var categories = null;
        var users = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('.action-buttons-table').on("click", '#new-smart-phrase-button', function () {
                showNewSmartPhraseModal();
            });

            $('#modal-target').on("click", '#save-smart-phrase-button', function () {
                saveNewSmartPhrase();
            });

            $('#content-app-heading').on("click", '#searchButton', function () {
                searchPhrases();
            });

            $('#content-app-heading').on("click", '#clearButton', function () {
                clearFilters();
            });

            $('#content-app-heading').on("change", '.specialty-select', function () {
                filterUsers();
            });

            // Event handler to edit smart phrases items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            
            debrief.getSmartPhraseAdmin(function (data) {

                var context = data;
                categories = data.Categories;
                users = data.Users;

                context.Roles = APP_ROLES_NAMES;

                // Asynchronously load and compile the content-app-header template for this page.
                var compiledHeader = hbr.compile(template);
                var compiledModalTemplate = hbr.compile(modalTemplate);

                $('#content-app-heading').html(compiledHeader(context));
                $('#modal-target').html(compiledModalTemplate(context));

                searchPhrases();
            });
        };

        var filterUsers = function () {
            var specialtyId = $('.specialty-select').val();

            $.each($('.user-select option'), function(i, userSelectElement) {
                var userSelect = $(userSelectElement);
                var showUser = (specialtyId == '' || userSelect.data('specialty-id') == null
                    || userSelect.data('specialty-id') == specialtyId);

                if (showUser)
                    userSelect.show();
                else
                    userSelect.hide();
            });
        }

        var clearFilters = function () {
            $('.category-select').val('');
            $('.specialty-select').val('');
            $('.user-select').val('');

            filterUsers();
        }

        var searchPhrases = function() {
            var categoryId = $('.category-select').val();
            var specialtyId = $('.specialty-select').val();
            var userId = $('.user-select').val();

            debrief.getSmartPhrases(categoryId,
                specialtyId,
                userId,
                function(data) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    var context = {
                        Phrases: data,
                        Categories: categories,
                        Users: users,
                        Roles: APP_ROLES_NAMES
                    };

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    $.each($('.list-select'),
                        function(index, select) {
                            $(select).val($(select).data('original-value'));
                        });
                }
            );
        };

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
                    var userId = $editRow.find('.item-edit-user').val();
                    var stepId = $editRow.find('.item-edit-step').val();
                    var roleId = $editRow.find('.item-edit-role').val();
                    debrief.editSmartPhrase(smartPhraseId, phrase, categoryId, userId, stepId, roleId, function (data) {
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
            var userId = $('#new-user-id').val();
            var stepId = $('#new-step-id').val();
            var roleId = $('#new-role-id').val();

            if (phrase == '') {
                alert('Please provide a phrase');
                return;
            }

            debrief.newSmartPhrase(phrase, categoryId, userId, stepId, roleId, function (data) {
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
/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/administration',
    'opflow/model/cards',
    'opflow/model/item',
    'opflow/model/specialty',
    'opflow/model/users',
    'text!opflow/view/vendor-tray-history/app-content-header.html',
    'text!opflow/view/vendor-tray-history/list.html',
    'text!opflow/view/vendor-tray-history/tray-question-template.html'],
    function ($, hbr, moment, datepicker, admin, card, item, specialties, users, headerTemplate, listTemplate, trayQuestionTemplate) {
        
        var compiledHeader = hbr.compile(headerTemplate);
        var compiledListTemplate = hbr.compile(listTemplate);
        var compiledQuestionTemplate = hbr.compile(trayQuestionTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            $('#content-app-heading').on('change', '.specialty-select', updateSpecialty);
            $('#content-app-heading').on('change', '.surgeon-select', updateSurgeon);
            $('#content-app-heading').on('change', '.category-select', updateQuestions);

            $('#content-app-heading').on('click', '#searchButton', getTrayHistory);
            $('#content-app-heading').on('click', '#clearButton', clearFilters);

            refreshPage();
        };

        var refreshPage = function() {
            getTrayHistory();

            specialties.get(function(specialties) {
                item.find('collection', null, null, function(collections) {
                    var context = {
                        Specialties: specialties,
                        Collections: collections
                    };
                    $('#content-app-heading').html(compiledHeader(context));

                    $('.datepicker').datetimepicker({
                        format: 'MM/DD/YYYY'
                    });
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

        var updateQuestions = function() {
            var $questionDiv = $('.tray-questions');
            $questionDiv.empty();
            
            var itemId = $('.category-select').val();
            if (itemId == '') {
                return;
            }
            
            item.getTrayQuestions(itemId, function(questions) {
                $('.tray-questions').html(compiledQuestionTemplate(questions));
            });
        };
        
        var clearFilters = function() {
            $('.specialty-select').val('');
            $('.surgeon-select').val('');
            $('.card-select').val('');
            $('.search-begin').val('');
            $('.search-end').val('');
            $('.category-select').val('');

            updateSpecialty();
            updateSurgeon();
            updateQuestions();
        };

        var getTrayHistory = function() {
            var specialtyId = $('.specialty-select').val();
            var userId = $('.surgeon-select').val();
            var cardId = $('.card-select').val();
            var beginDate = $('.search-begin').val();
            var endDate = $('.search-end').val();
            var itemId = $('.category-select').val();

            var questions = new Array();
            $.each($('.question-row'), function() {
                var $row = $(this);
                var questionId = $row.data('question-id');
                var answer = $row.find('select.question-answer').val();

                if (answer != '') {
                    questions.push(
                        {
                            QuestionID: questionId,
                            Answer: answer
                        });
                }
            });

            admin.getVendorTrayHistory(
                specialtyId, userId, cardId, beginDate, endDate, itemId,
                questions,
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